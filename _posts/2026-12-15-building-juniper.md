---
layout: post
title: "Juniper: an AI ordering assistant for an in-house sourdough bakery"
subtitle: "How we built a text-message assistant where agents handles the conversation and plain code makes every decision that matters."
eyebrow: "Project write-up"
date: 2026-12-15 20:00:00 -0500
author: Enrico Elizan
reading_time: "12 min read"
categories: projects
tags: [juniper, ai-agents, claude, python, sms]
redirect_from:
  - /2026/12/15/building-juniper/
excerpt: "Customers and the baker text one phone number. Two Claude agents handle the conversations, and plain Python decides every price, pickup window and status."
---

My wife runs a small sourdough business out of our home. Every week, orders come in the way they
always have for small food businesses: a text from a neighbor, a text from a friend of a friend, a
"can I get two of the garlic ones Thursday?" at 11 pm. She keeps track of it all in her head, in
her messages app and on a sheet of paper by the oven.

Juniper is the assistant I built to take that load off her. It keeps everything she and her
customers already like about ordering by text, and adds the bookkeeping, reminders and rules that an
in-house bakery never has time for.

This post walks through the use case, how the system is put together, and how the two AI agents at
its center are designed.

{% include screenshot.html src="/assets/images/juniper/hero-ordering-by-text.svg" title="Hero: a customer ordering by text" caption="Placeholder for a hero image: a phone showing a short ordering conversation with Juniper." %}

## The use case

A home bakery has a narrow set of jobs, and almost all of them happen in text messages:

- **Customers** ask what is on the menu, what it costs and when they can pick up. They place,
  check, change and cancel orders.
- **The baker** needs to know what to bake and for whom, move orders along as she bakes them, record
  who paid and how, enter walk-up and market sales, and send the occasional "your bread is ready
  early" text.

There are also rules that are easy to forget at 11 pm: pickup happens only on certain days and in
certain windows, orders need 48 hours of notice, there are no same-day orders, and some loaves come
in variants (the chilli oil loaf has a heat level) that have to be asked about.

The goal was never to replace texting with an app. Customers should not have to download anything
or create an account, and the baker should be able to run the business from her phone. So Juniper
had one hard constraint from day one: **it stays text based.** Everyone texts one number, and an
assistant on the other end does the rest.

<div class="callout" markdown="1">
**Design goal**
Keep the friendliness of texting a person, and add the reliability of a real order system,
without asking anyone to change how they already work.
</div>

## Project overview

Juniper is a working MVP. Here is what it does today.

**For customers**

- Order by text, with no app or account. First-time customers give their name and email once.
- Ask about the menu, prices, pickup days and availability.
- Place, look up, change or cancel an order. Juniper reads back a summary and waits for a "yes".
- Only valid pickup slots are offered. If a date is too soon, Juniper explains why and suggests the
  next open dates.
- Get a confirmation by text and email with the items, total, pickup window and payment details.

**For the baker**

- Text Juniper to list or search orders, update statuses, mark orders paid, enter orders by hand,
  see how many loaves to bake, or message a customer.
- Get a text for every new order, change and cancellation.
- Take over any customer conversation and reply as herself. Juniper also hands a chat to her on its
  own when it is unsure or something fails.
- A web view with an orders table, a pickup calendar, every conversation, sent emails and an
  audit log.

Here is a typical exchange:

<div class="sms">
  <p class="out"><span class="who">Customer</span>Hi! Can I get 2 white sandwich loaves for Wednesday?</p>
  <p class="in"><span class="who">Juniper</span>Hi, this is Juniper Sourdough! Before we get started, could you tell me your full name and email address?</p>
  <p class="out"><span class="who">Customer</span>Maya Chen, maya@example.com</p>
  <p class="in"><span class="who">Juniper</span>Thanks, Maya! Here's your order: 2 White Sandwich Loaves, $20.00, pickup Wednesday 12 pm to 5 pm. Pay at pickup. Want me to place it?</p>
  <p class="out"><span class="who">Customer</span>Yes please</p>
  <p class="in"><span class="who">Juniper</span>You're all set! A confirmation is on its way by text and email.</p>
</div>

{% include screenshot.html src="/assets/images/juniper/text-simulator-ordering.svg" title="Text simulator: customer ordering flow" caption="Placeholder: the Streamlit text simulator, showing a new customer placing an order end to end." %}

### The stack

| Layer | Choice |
| --- | --- |
| Language | Python 3.11 |
| Models | Claude, through the Messages API with tool use |
| Data | SQLAlchemy, SQLite for the demo, Postgres (Supabase) for hosting |
| SMS | Twilio behind a feature flag, with a simulator for the demo |
| Web | FastAPI for the Twilio webhook, Streamlit for the demo and baker view |
| Config | `config.yaml` for the menu, prices, pickup schedule and message templates |

Nothing about the business lives in a prompt. The menu, prices, pickup windows and cutoff rules are
all in one YAML file, so my wife can add a loaf or change a price without touching code.

## System design

The architecture is deliberately small. Every inbound message, whether it comes from a real SMS,
the demo simulator or a command-line chat, goes through the same entry point.

{% include figure.html src="/assets/images/juniper/architecture-overview.png" caption="Figure 1. Inbound messages are routed by phone number to one of two agents. Both share a tool-loop engine, a propose and confirm state machine, and code-owned pricing and rules." %}

### One number, two roles

The router looks at the sender's phone number. The baker's registered number goes to the **baker
agent**, and every other number goes to the **customer agent** (a new number becomes a new
customer). There is no login and no menu of options. The phone number is the identity.

Before any agent runs, the router stores the inbound message. If the baker has taken over that
customer's conversation, the router does not call an agent at all. It forwards the text to her and
stops.

### Code decides, the AI drafts

The single most important design decision in Juniper is a line between what the model does and what
code does:

> The model handles language. Code handles every price, total, date, cutoff and status.

The agents can only act through tools. The tools call ordinary Python services (`rules.py` and
`orders.py`) that read from `config.yaml`, check the rules, and return typed results: a `Quote`, a
`PricedOrder`, a `PickupCheck`. When a rule says no, the service raises a `RuleError`, and the tool
loop hands that message back to the model as a tool error it can explain in plain language.

The result is that the model never adds up a total or decides whether Thursday is too soon. It reads
back what the code returned. If the model misunderstands something, the worst outcome is a
confusing sentence, not a wrong charge or an order for a day the baker is not baking.

### Nothing changes without a yes

Every change an agent wants to make (a new order, an edit, a cancellation, a status change, a
payment, a message to a customer) goes through a small propose and confirm state machine in
`services/actions.py`:

1. The agent calls a `propose_` tool. The service validates it and stores a `pending_action` on the
   conversation: the kind of action, its payload, a human-readable summary and the inbound message it
   was proposed in.
2. The agent reads the summary back and asks for confirmation.
3. Only when a **new** inbound message arrives can `confirm_pending_action` run. The service checks
   that the confirmation came from a later message than the proposal, re-checks every rule (a cutoff
   may have passed in the meantime), executes the change and writes an audit log entry with before
   and after values.

That second check matters. It means a model cannot propose and confirm in the same turn, no matter
what the conversation says. A "yes" has to come from the person.

{% include figure.html src="/assets/images/juniper/architecture-classes.png" caption="Figure 2. The core types: the Tool and AgentReply dataclasses, the pending action stored on each Conversation, the frozen pricing and rule results, and the data model." %}

### Data model

The schema is simple: `customers`, `orders`, `order_items`, `conversations` (one per phone number,
with handoff state and any proposal waiting for a yes), `messages`, `audit_log` and
`email_outbox`. Order items keep the name and price they were ordered at, so history stays correct
when the menu changes.

The order lifecycle is a four-state machine, with payment tracked separately:

```
CREATED ──> IN_PROGRESS ──> COMPLETED
   │              │
   └──────────────┴──> CANCELLED
```

Customers can change or cancel on their own only while an order is `CREATED` and before the cutoff.
After that, Juniper offers to pass the request to the baker.

## Agent design

Juniper has two agents, and they are intentionally plain. There is no agent framework: each agent is
a system prompt, a list of tools and a `respond()` function, and both run on the same short tool loop
written directly against the Claude Messages API.

### The tool loop

The shared engine in `agents/base.py` is about a hundred lines. It sends the system prompt, the
conversation and the tool definitions to Claude, runs any tool calls the model makes, sends the
results back and repeats until the model answers in text, for at most ten rounds.

```python
# Simplified from agents/base.py
@dataclass
class Tool:
    name: str
    description: str
    properties: dict[str, Any]
    handler: Callable[..., dict]
    required: list[str] = field(default_factory=list)


def run_agent(system: str, messages: list[dict], tools: list[Tool]) -> AgentReply:
    by_name = {t.name: t for t in tools}
    for _ in range(MAX_TOOL_ROUNDS):
        response = client().messages.create(
            model=settings.model, system=system, messages=messages,
            tools=[t.definition() for t in tools], max_tokens=8000,
        )
        if response.stop_reason != "tool_use":
            return AgentReply(text_of(response), used)
        # run each tool_use block through by_name[block.name].handler(**block.input)
        # a RuleError becomes an error tool_result the model can explain
        ...
```

Two error paths are handled differently on purpose. A `RuleError` is an expected "no" from the
business rules, so it goes back to the model as a tool error and the model explains it. Anything
else (an API error, a refusal, a bug, a runaway loop) ends the turn. The router then sends a safe
fallback message and, for customers, hands the conversation to the baker. Nobody is ever left
without a reply.

Each agent builds its tools with closures over the current database session and conversation. That
is how scoping works: the customer agent's `list_my_orders` can only ever see orders for the phone
number it is talking to, because the conversation is baked into the tool, not passed in by the model.

### The customer agent

The customer agent is the friendly front desk. Its tools:

| Tool | What it does |
| --- | --- |
| `get_menu`, `get_pickup_options`, `check_pickup_date` | Read the menu and open pickup dates from config and rules |
| `save_customer_details` | Store a first-time customer's name and email |
| `quote_order` | Price a set of items for a date, without saving anything |
| `propose_order`, `propose_order_change`, `propose_cancellation` | Stage a change for the customer to confirm |
| `confirm_pending_action`, `discard_pending_action` | Act on the customer's yes or no |
| `list_my_orders` | Look up the sender's own orders |
| `handoff_to_baker` | Pass the conversation to a person |

The system prompt is short and mostly rules: write like an SMS (a few sentences, no markdown, no
emojis), never state a price, window or status from memory, only offer dates the tools say are
open, and always read back a summary before confirming. It also tells the agent when to step aside:
if it is unsure, the customer is upset, or the request is outside ordering (custom cakes,
wholesale, allergy questions it cannot answer from the menu), it calls `handoff_to_baker`.

{% include screenshot.html src="/assets/images/juniper/date-too-soon.svg" title="Customer agent: date too soon, next open dates offered" caption="Placeholder: a customer asks for a date inside the 48 hour cutoff, and Juniper explains why and offers the next open dates." %}

### The baker agent

The baker agent is a back-office assistant. Its tools cover the other side of the business:
`list_orders`, `get_order`, `bake_summary` (how many of each loaf for a date range),
`propose_status_change`, `propose_mark_paid`, `propose_manual_order` for walk-ups and markets,
`propose_order_change`, `propose_customer_message` and `set_customer_handoff` to take over or hand
back a customer conversation.

Its prompt is tuned to how my wife actually texts: short, scannable answers, no unrequested
caveats or corrections, and when she says "no" or "thanks", a one-line sign-off instead of another
question. She can refer to an order by its reference (`J-4F7Q2K`) or by a customer's name, and the
agent looks it up and asks only when the name is ambiguous.

<div class="figure-pair">
{% include screenshot.html src="/assets/images/juniper/baker-bake-summary.svg" title="Baker texting: bake summary" caption="Placeholder: the baker asks how many loaves she needs for Wednesday." %}
{% include screenshot.html src="/assets/images/juniper/baker-mark-paid.svg" title="Baker texting: mark paid" caption="Placeholder: the baker records a cash payment and confirms it." %}
</div>

### Giving the model the right context

Most of the reliability work in Juniper ended up being about context rather than prompts. Each turn,
the system prompt is assembled from a few small pieces:

- **A calendar.** The current local time plus the next fifteen days, each marked with its pickup
  window or "no pickup". This lets the model map "next Tuesday" to a real date without doing date
  arithmetic.
- **A record of what is done.** A list of actions completed in this chat over the last week, taken
  from the audit log. When an earlier reply says an order was placed, the model can trust it rather
  than second-guess it.
- **Tool notes in history.** Earlier replies are annotated with the tools that were used to produce
  them (the person never sees these notes), so the model knows which answers came from lookups.
- **The pending proposal**, if there is one, so a bare "yes" or "no" is never ambiguous.
- **History rules.** Facts always come from a fresh tool call, not from earlier replies, and data that
  changed between turns is not a mistake to apologize for.

That last point came straight from testing. Early versions would notice that an order count had
changed since an earlier reply and add an unprompted correction. Nothing was wrong; new orders had
simply arrived. A few lines of guidance fixed it.

### A person is always one step away

Handoff is a first-class state, not an error path. When a conversation is handed to the baker,
Juniper stops answering that customer and forwards their texts to her. She replies as herself, and
when she is done she hands the chat back. Juniper picks up where she left off, and her messages show
up in the agent's history marked as sent by the baker.

{% include screenshot.html src="/assets/images/juniper/handoff-to-baker.svg" title="Handoff: baker takes over a conversation" caption="Placeholder: a request for a custom cake is handed to the baker, who replies directly." %}

## The baker's view

Alongside texting, the baker has a web view built in Streamlit. It is the place for things that are
easier to see than to ask about.

{% include screenshot.html src="/assets/images/juniper/admin-orders-dashboard.png" title="Juniper Sourdough admin web app: Orders" caption="The Orders view in the baker's web app: filter by status, payment and pickup dates, see totals and what is still unpaid, and update or hand-enter an order." %}

{% include screenshot.html src="/assets/images/juniper/pickup-calendar.svg" title="Pickup calendar" caption="Placeholder: the week's pickups by day and window, with loaf counts." %}

{% include screenshot.html src="/assets/images/juniper/admin-assistant.svg" title="Admin assistant" caption="Placeholder: the baker's own chat with Juniper, with shortcut buttons and Confirm and Discard buttons for a pending change." %}

{% include screenshot.html src="/assets/images/juniper/audit-log.svg" title="Audit log" caption="Placeholder: every action with who did it and the before and after values." %}

## Testing without a model

The test suite never calls the API. The agent loop is tested against a scripted model that returns
fixed tool calls and replies, which makes it possible to test the things that actually matter: that
a proposal cannot be confirmed in the same turn, that a cutoff that passes between proposal and
confirmation still blocks the change, that a customer can only see their own orders, and that any
failure ends in a handoff. The business rules are tested directly, and a pinned clock
(`JUNIPER_NOW`) makes cutoff behavior reproducible.

## What I learned

- **Draw the line early.** Deciding up front that the model never computes a number made almost
  every other decision easier, and made the system much easier to trust.
- **Confirmation belongs in code, not in the prompt.** Asking the model to "always confirm" is a
  good start. Making it impossible to confirm without a new message from the person is what makes it
  safe.
- **Small, boring agents work.** Two prompts, a list of tools and a hundred-line loop were enough.
  The effort went into the tools and the context, not the orchestration.
- **Plan for the human.** The handoff path gets used, and it is what makes customers comfortable
  texting a bot at all.

## What's next

- Go live on real SMS: the Twilio integration is in place and waiting on number registration.
- Confirmation emails through a transactional email service.
- Postgres in production with migrations.
- A fuller baker web app with authentication, payments and revenue history.
- Bake planning and ingredient shopping suggestions based on upcoming orders.

If you are building something similar for a small business, I hope this is a useful starting point.
The short version: let the model talk, let code decide, and always keep a person one text away.
