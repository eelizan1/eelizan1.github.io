import { Heading } from "@/components/heading"
import { Blobs, Dot, Dots, Triangle } from "@/components/shapes"
import { If } from "@/lib/liquid"

function CornerShapes() {
  return (
    <div aria-hidden="true" className="max-lg:hidden">
      <Blobs top="teal" left="sand" right="coral" className="absolute top-4 right-20 w-44" />
      <Triangle className="top-8 right-72 size-5 rotate-12 text-coral" />
      <Dots className="top-36 right-10 w-16 text-teal" />
      <Dot className="top-32 right-80 size-2 text-navy" />
    </div>
  )
}

export function PageLayout() {
  return (
    <div className="relative px-6 pt-8 pb-20 sm:px-12 lg:px-20">
      <CornerShapes />
      <header className="relative flex flex-col justify-center lg:min-h-44 lg:max-w-[65%]">
        <Heading as="h1">{"{{ page.title | escape }}"}</Heading>
        <If cond="page.lede">
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground">{"{{ page.lede }}"}</p>
        </If>
      </header>
      <div className="relative mt-12">{"{{ content }}"}</div>
    </div>
  )
}

export function PostLayout() {
  return (
    <article className="relative px-6 pt-8 pb-20 sm:px-12 lg:px-20" itemScope itemType="http://schema.org/BlogPosting">
      <CornerShapes />
      <header className="relative lg:min-h-48 lg:max-w-[68%]">
        <If cond="page.eyebrow">
          <p className="mb-4 font-semibold text-teal-ink">{"{{ page.eyebrow | escape }}"}</p>
        </If>
        <h1 className="text-3xl leading-tight font-semibold tracking-tight text-pretty text-navy sm:text-4xl sm:leading-tight lg:text-5xl lg:leading-tight" itemProp="name headline">
          {"{{ page.title | escape }}"}
        </h1>
        <If cond="page.subtitle">
          <p className="mt-5 text-xl leading-relaxed text-muted-foreground">{"{{ page.subtitle | escape }}"}</p>
        </If>
        <p className="mt-6 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
          <time dateTime="{{ page.date | date_to_xmlschema }}" itemProp="datePublished">
            {"{{ page.date | date: site.minima.date_format }}"}
          </time>
          <If cond="page.reading_time">
            <span>{"{{ page.reading_time }}"}</span>
          </If>
          <If cond="page.author">
            <span itemProp="author">{"{{ page.author }}"}</span>
          </If>
        </p>
      </header>
      <div className="prose mx-auto mt-12 max-w-3xl text-lg" itemProp="articleBody">
        {"{{ content }}"}
      </div>
    </article>
  )
}
