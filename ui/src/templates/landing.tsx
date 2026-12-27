import { AppWindow, Bot, Workflow } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Heading } from "@/components/heading"
import { Portrait } from "@/components/portrait"
import { Blobs, Dot, Dots, Ring, Triangle } from "@/components/shapes"
import { For, url } from "@/lib/liquid"
import { ServiceCard } from "./services"

export function LandingLayout() {
  return (
    <>
      <section className="relative px-6 pt-8 pb-16 sm:px-12 lg:px-20 lg:pb-24">
        <div aria-hidden="true" className="absolute right-0 bottom-0 h-full w-3/5 rounded-tl-[100%] bg-wash max-lg:hidden" />
        <div className="relative grid items-center gap-14 lg:grid-cols-[1fr_1.05fr]">
          <div>
            <h1 className="text-4xl leading-tight font-semibold tracking-tight text-balance text-navy sm:text-5xl sm:leading-tight">
              {"{{ page.headline }}"} <span className="text-coral-ink">{"{{ page.role }}"}</span>
            </h1>
            <p className="mt-6 max-w-prose text-lg leading-relaxed text-muted-foreground">
              {"{{ page.lede | default: site.tagline }}"}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <a href={url('"/contact/"')}>Start a project</a>
              </Button>
              <Button asChild size="lg" variant="outline">
                <a href={url('"/work/"')}>See my work</a>
              </Button>
            </div>
          </div>
          <Portrait highlights />
        </div>
      </section>

      <section id="about" className="relative grid items-center gap-14 px-6 py-12 sm:px-12 lg:grid-cols-[1fr_1.4fr] lg:px-20">
        <div aria-hidden="true" className="relative mx-auto w-full max-w-72">
          <Blobs top="navy" left="teal" right="coral" className="w-full">
            <Workflow className="absolute top-[17%] left-1/2 size-[17%] -translate-x-1/2 text-white" strokeWidth={1.5} />
            <Bot className="absolute bottom-[16%] left-[13%] size-[19%] text-white" strokeWidth={1.5} />
            <AppWindow className="absolute right-[13%] bottom-[16%] size-[19%] text-navy" strokeWidth={1.5} />
          </Blobs>
          <Triangle filled className="top-[12%] right-[4%] size-4 text-sand" />
          <Dots className="right-[-8%] -bottom-6 w-16 text-sand" />
        </div>
        <div className="relative">
          <Heading>Who am I?</Heading>
          <div className="mt-6 max-w-prose space-y-4 text-lg leading-relaxed text-muted-foreground">{"{{ content }}"}</div>
          <Button asChild className="mt-7">
            <a href={url('"/about/"')}>Read about me</a>
          </Button>
          <Ring className="top-2 right-4 size-4 text-sand max-sm:hidden" />
          <Dot className="right-0 bottom-3 size-2 text-coral max-sm:hidden" />
        </div>
      </section>

      <section id="services" className="relative px-6 py-12 sm:px-12 lg:px-20">
        <Heading tone="coral">What I provide</Heading>
        <Ring className="top-20 right-[24%] size-4 text-teal max-sm:hidden" />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          <For each="s in site.data.services">
            <ServiceCard />
          </For>
        </div>
      </section>

      <section id="work" className="relative px-6 py-12 sm:px-12 lg:px-20">
        <Heading tone="navy">Selected work</Heading>
        <Triangle className="top-16 right-[18%] size-5 rotate-12 text-teal max-sm:hidden" />
        <div className="mt-10 grid gap-8">
          {"{%- for p in site.data.projects limit: 3 -%}{% include project-card.html project=p %}{%- endfor -%}"}
        </div>
        <Button asChild variant="outline" className="mt-8">
          <a href={url('"/work/"')}>All projects</a>
        </Button>
      </section>

      <section className="relative mx-6 mt-8 mb-16 overflow-hidden rounded-2xl bg-navy px-8 py-12 text-white sm:mx-12 sm:px-12 lg:mx-20">
        <span aria-hidden="true" className="absolute -right-10 -bottom-24 size-56 rounded-full bg-teal max-sm:hidden" />
        <span aria-hidden="true" className="absolute right-32 -bottom-28 size-44 rounded-full bg-coral max-sm:hidden" />
        <h2 className="relative text-3xl font-semibold tracking-tight">Interested in working together?</h2>
        <Button asChild size="lg" className="relative mt-6 bg-white text-navy hover:bg-sand">
          <a href={url('"/contact/"')}>Get in touch</a>
        </Button>
      </section>
    </>
  )
}
