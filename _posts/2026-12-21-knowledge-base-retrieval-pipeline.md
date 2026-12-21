---
layout: post
title: "Building a knowledge base for AI agents: extraction, chunking, embedding and retrieval"
subtitle: "A hands-on walkthrough of an open-source retrieval pipeline, from raw PDFs and web pages to a chat app that answers with citations."
eyebrow: "Project write-up"
date: 2026-12-21 00:00:00 -0500
author: Enrico Elizan
reading_time: "12 min read"
categories: projects
tags: [rag, retrieval, embeddings, docling, lancedb, python, ai-agents]
excerpt: "How to turn documents, PDFs and websites into a searchable knowledge base for an AI agent, using Docling for extraction and chunking, LanceDB for vector storage and a small Streamlit chat app on top."
---

One of the first things an AI agent needs is access to **your** data: the documents, PDFs and web
pages that hold what your company knows or what the problem you are solving requires. A model on its
own cannot answer "what does our refund policy say?" or "what did the technical report conclude?".
You have to hand it the right text at the right moment.

That is what a **knowledge base retrieval pipeline** does. This post walks through a small project I
built to learn the whole loop end to end, following a tutorial on
[Docling](https://github.com/docling-project/docling), IBM's open-source document parsing library. The
extraction side is fully open source and runs locally. OpenAI is used for embeddings and the chat
model, but both are swappable, and the concepts apply no matter which vector database, embedding
model or LLM you choose.

{% include figure.html src="/assets/images/knowledge-base-retrieval/pipeline-overview.svg" caption="The whole system in one picture: an indexing path that runs when sources change, and a querying path that runs on every question." %}

## Project overview

The project is five short Python scripts, each one a stage of the pipeline. Running them in order is
the tutorial.

| File | Stage | What it does |
| --- | --- | --- |
| `1-extraction.py` | Extract | Converts a PDF, a web page, or a whole website into a unified document object |
| `2-chunking.py` | Chunk | Splits documents into token-aware pieces that fit the embedding model |
| `3-embedding.py` | Embed and store | Embeds the chunks and writes them to a LanceDB table |
| `4-search.py` | Retrieve | Runs a similarity search against the table |
| `5-chat.py` | Answer | A Streamlit chat app that retrieves context and answers with citations |

Two helpers live in `utils/`: a sitemap crawler and a tokenizer wrapper.

<div class="callout" markdown="1">
**The core idea**
Don't hand the model whole documents. Break them into meaningful chunks, index those chunks by
meaning, and at question time retrieve only the few that matter.
</div>

## Design details

### Stage 1: extraction

Real knowledge is scattered across formats. The goal of extraction is to turn all of it into one
consistent structure, so the rest of the pipeline never has to care whether something started as a
PDF or a web page.

Docling's `DocumentConverter` does that. Whatever you feed it (PDF, DOCX, PowerPoint, HTML) comes back
as a `DoclingDocument`, a structured object that preserves headings, paragraphs, lists and tables.

```python
from docling.document_converter import DocumentConverter

converter = DocumentConverter()

# A PDF, straight from a URL
result = converter.convert("https://arxiv.org/pdf/2408.09869")
document = result.document

markdown = document.export_to_markdown()
as_dict = document.export_to_dict()
```

The first PDF run downloads some local layout and OCR models, so it is slow once and fast afterwards.
The payoff is quality. Headings come out as proper Markdown headings, and tables, which trip up many
open-source PDF parsers, come out as clean Markdown tables with no stray characters. That matters
because garbage in the extraction step becomes garbage in every embedding downstream.

Web pages work the same way. HTML is parsed directly, so it is much faster than a PDF.

```python
result = converter.convert("https://docling-project.github.io/docling/")
print(result.document.export_to_markdown())
```

#### Crawling a whole site with its sitemap

To ingest an entire website rather than one page, lean on a file almost every site publishes:
`sitemap.xml`. A small helper fetches it and returns every URL listed inside. If the site has no
sitemap, it falls back to just the base URL.

```python
import xml.etree.ElementTree as ET
from urllib.parse import urljoin
import requests

def get_sitemap_urls(base_url: str, sitemap_filename: str = "sitemap.xml") -> list[str]:
    sitemap_url = urljoin(base_url.rstrip("/") + "/", sitemap_filename)
    response = requests.get(sitemap_url, timeout=10)

    if response.status_code == 404:          # no sitemap: just index the page we were given
        return [base_url.rstrip("/")]
    response.raise_for_status()

    root = ET.fromstring(response.content)
    ns = {"ns": root.tag.split("}")[0].strip("{")} if "}" in root.tag else None
    locs = root.findall(".//ns:loc", ns) if ns else root.findall(".//loc")
    return [e.text.strip() for e in locs if e.text]
```

Then `convert_all` streams through the URLs:

```python
urls = get_sitemap_urls("https://docling-project.github.io/docling/")

docs = [r.document for r in converter.convert_all(urls)]
```

Now a PDF, a single page or an entire website all produce the same kind of object. That uniformity is
the real win of this stage.

### Stage 2: chunking

Why not embed each document whole? Two reasons. Embedding models have a maximum input size, and even
when a document fits, a single vector for a 40-page report is too blurry to be useful. When someone
asks a narrow question you want the one paragraph that answers it, not the entire book.

But chunking is not just "cut every 500 words". A naive split can slice a table in half or separate a
heading from the paragraph it introduces. Docling offers two chunkers that work together:

- The **hierarchical chunker** uses the document's own structure, so sections, paragraphs and lists
  stay together as logical units.
- The **hybrid chunker** starts from that, then makes the chunks fit your embedding model: it
  **splits** chunks that are too large for the model, and **merges** chunks that are too small, such
  as a lone header or a one-line paragraph.

{% include figure.html src="/assets/images/knowledge-base-retrieval/hybrid-chunking.svg" caption="The hybrid chunker respects document structure first, then enforces the embedding model's token limit." %}

Because token counts differ between models, the chunker needs to count tokens the same way your
embedding model does. For OpenAI's `text-embedding-3-large`, that means `tiktoken` with the
`cl100k_base` encoding and a limit of 8,191 tokens:

```python
import tiktoken
from docling.chunking import HybridChunker
from docling_core.transforms.chunker.tokenizer.openai import OpenAITokenizer

MAX_TOKENS = 8191  # text-embedding-3-large's maximum input length

tokenizer = OpenAITokenizer(
    tokenizer=tiktoken.get_encoding("cl100k_base"),
    max_tokens=MAX_TOKENS,
)

chunker = HybridChunker(tokenizer=tokenizer, merge_peers=True)
chunks = list(chunker.chunk(dl_doc=document))
```

On the Docling technical report, this turned a full PDF into **36 chunks**, every one guaranteed to
fit the embedding model. Chunk size is a tunable trade-off: smaller chunks give sharper matches but
less surrounding context, larger chunks do the opposite. The token limit is a ceiling, not a target,
so you can pass a smaller `max_tokens` if you want tighter chunks.

### Stage 3: embedding and storage

An embedding turns a piece of text into a vector, a list of numbers positioned so that texts with
similar meaning land close together. Storing one vector per chunk lets us search by meaning rather
than by keyword.

I used [LanceDB](https://lancedb.com/) because it is embedded: the database is just files in a
folder, much like SQLite, so there is nothing to run or configure. It also lets you attach the
embedding function to the table itself, which removes a lot of plumbing. In a production system I
would reach for Postgres with `pgvector`, but the pipeline is identical.

First, define the schema. Each row holds the chunk text, its vector, and a small metadata record that
will power citations later.

```python
from lancedb.embeddings import get_registry
from lancedb.pydantic import LanceModel, Vector

func = get_registry().get("openai").create(name="text-embedding-3-large")

class ChunkMetadata(LanceModel):
    """Fields must be in alphabetical order (a Pydantic/LanceDB requirement)."""
    filename: str | None
    page_numbers: list[int] | None
    title: str | None

class Chunks(LanceModel):
    text: str = func.SourceField()                        # this gets embedded
    vector: Vector(func.ndims()) = func.VectorField()     # ...into this column
    metadata: ChunkMetadata
```

{% include figure.html src="/assets/images/knowledge-base-retrieval/chunk-record.svg" caption="Each chunk is reduced to the three things retrieval needs: text, a vector, and citation metadata." %}

<div class="callout" markdown="1">
**A gotcha worth knowing**
When a LanceDB Pydantic model contains a nested sub-model, the nested fields must be declared in
alphabetical order. Get it wrong and you will see confusing errors that point nowhere near the real
cause.
</div>

Next, reshape each Docling chunk into that schema. A chunk carries a lot of provenance data, and we
keep only what we will use: the file name, the pages the chunk spans, and the nearest heading.

```python
processed_chunks = [
    {
        "text": chunk.text,
        "metadata": {
            "filename": chunk.meta.origin.filename,
            "page_numbers": sorted({
                prov.page_no
                for item in chunk.meta.doc_items
                for prov in item.prov
            }) or None,
            "title": chunk.meta.headings[0] if chunk.meta.headings else None,
        },
    }
    for chunk in chunks
]
```

Finally, create the table and add the rows:

```python
import lancedb

db = lancedb.connect("data/lancedb")
table = db.create_table("docling", schema=Chunks, mode="overwrite")

table.add(processed_chunks)      # embeddings are computed here, automatically
print(table.count_rows())        # 36
```

That `table.add` call is doing quiet work: because the embedding function is bound to the schema,
LanceDB embeds each chunk's `text` and fills in the `vector` column for us.

### Stage 4: retrieval

With the data indexed, searching is a single call. The query is embedded with the same model, and
LanceDB returns the nearest chunks by vector distance.

```python
table = lancedb.connect("data/lancedb").open_table("docling")

results = table.search(query="what's docling?", query_type="vector").limit(3)
print(results.to_pandas())
```

The result includes each chunk's text, vector, metadata and a distance score. LanceDB also supports
keyword and hybrid search, which is worth exploring when exact terms such as product names or error
codes matter more than meaning.

At this point you have a working knowledge base. Anything that can call a function can now use it:
a script, a web app, or an AI agent exposing `search` as a tool.

### Stage 5: the chat app

The last step puts a face on it. A small Streamlit app ties retrieval to a language model in three
moves: search the table, format the hits into context with their sources, and ask the model to answer
**only** from that context.

```python
def get_context(query: str, table, num_results: int = 5) -> str:
    results = table.search(query).limit(num_results).to_pandas()
    contexts = []
    for _, row in results.iterrows():
        meta = row["metadata"]
        pages = list(meta["page_numbers"] or [])
        source = " - ".join(filter(None, [
            meta["filename"],
            f"p. {', '.join(map(str, pages))}" if pages else None,
        ]))
        contexts.append(f"{row['text']}\nSource: {source}\nTitle: {meta['title']}")
    return "\n\n".join(contexts)
```

```python
def get_chat_response(messages, context: str) -> str:
    system_prompt = f"""You are a helpful assistant that answers questions based on the provided context.
Use only the information from the context to answer questions. If you're unsure or the context
doesn't contain the relevant information, say so.

Context:
{context}
"""
    stream = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "system", "content": system_prompt}, *messages],
        stream=True,
    )
    return st.write_stream(stream)
```

The chat loop itself is Streamlit's built-in chat elements: `st.chat_input` for the question,
`st.chat_message` for the history, and an expandable "Searching document..." panel that shows exactly
which chunks were retrieved, with file name, page and section. Run it with:

```bash
streamlit run 5-chat.py
```

{% include figure.html src="/assets/images/knowledge-base-retrieval/query-sequence.svg" caption="One chat turn: embed, search, build the prompt from retrieved chunks, stream the answer, and show the sources." %}

Two details make the answers trustworthy. The system prompt tells the model to use only the supplied
context and to admit when it does not know, which reduces made-up answers. And because every chunk
carried its metadata through the pipeline, every answer can show where it came from. Changing the
number of retrieved chunks is a one-line edit (`num_results`), which makes it easy to feel how
retrieval depth changes answer quality.

## Setup

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt     # docling, lancedb, openai, streamlit, tiktoken, ...
echo "OPENAI_API_KEY=your-key" > .env

python 1-extraction.py
python 2-chunking.py
python 3-embedding.py               # builds data/lancedb
python 4-search.py
streamlit run 5-chat.py
```

## What I took away

- **Extraction quality sets the ceiling.** Clean tables and headings in means useful chunks out. It is
  worth testing your parser on your messiest documents first.
- **Unify early.** Converting everything to one document model means PDFs, pages and Word files share
  one pipeline.
- **Chunk with the embedding model in mind.** Structure-aware splitting plus token-aware merging
  beats cutting every N characters.
- **Carry metadata all the way through.** Keeping filename, page and heading on each chunk is what
  makes citations nearly free later.
- **Keep the pieces swappable.** Docling, LanceDB, OpenAI and Streamlit are each one layer. Swap
  the vector store for `pgvector`, the embeddings for a local model, or the chat UI for an agent tool
  without changing the shape of the pipeline.

## Where to take it next

- Index many documents at once and use the sitemap crawler to build a knowledge base for a whole site.
- Try hybrid (keyword plus vector) search and compare results on exact-term queries.
- Add a re-ranking step between retrieval and the prompt.
- Expose `search` as a tool so an agent decides *when* to look something up, instead of retrieving on
  every turn.
- Support other file types such as DOCX and PPTX, which Docling already converts.

If you are building an agent that needs to know about your own material, this loop of extract, chunk,
embed, retrieve and answer is the foundation, and it fits in about a hundred lines of Python.
