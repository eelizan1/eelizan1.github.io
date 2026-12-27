import { GraduationCap } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Heading } from "@/components/heading"
import { Portrait } from "@/components/portrait"
import { Blobs, Dot, Dots, Triangle } from "@/components/shapes"
import { For, url } from "@/lib/liquid"

function JobCard() {
  return (
    <Card data-tone="{% cycle 'teal', 'navy', 'coral', 'sand' %}" className="gap-0 overflow-hidden border-none bg-wash py-0 pb-7 shadow-md">
      <div className="relative bg-tone px-6 pt-6 pb-11 text-center text-tone-foreground">
        <CardTitle className="text-xl">
          <h3>{"{{ job.company }}"}</h3>
        </CardTitle>
        <span
          aria-hidden="true"
          className="absolute -bottom-7 left-1/2 grid size-14 -translate-x-1/2 place-items-center rounded-full border-4 border-wash bg-navy text-xl font-semibold text-white"
        >
          {"{{ job.company | slice: 0 }}"}
        </span>
      </div>
      <CardHeader className="gap-1 pt-11">
        <p className="font-semibold text-coral-ink">{"{{ job.role }}"}</p>
        <CardDescription>{"{{ job.dates }}"}</CardDescription>
      </CardHeader>
      <CardContent className="pt-3 leading-relaxed text-muted-foreground">{"{{ job.summary }}"}</CardContent>
    </Card>
  )
}

export function AboutLayout() {
  return (
    <>
      <section className="relative px-6 pt-8 pb-16 sm:px-12 lg:px-20">
        <div aria-hidden="true" className="absolute right-0 bottom-0 h-full w-1/2 rounded-tl-[100%] bg-wash max-lg:hidden" />
        <div className="relative grid items-center gap-14 lg:grid-cols-[1.35fr_1fr]">
          <div>
            <Heading as="h1">About me</Heading>
            <div className="prose mt-8 text-lg">{"{{ content }}"}</div>
            <Button asChild className="mt-7">
              <a href={url('"/contact/"')}>Get in touch</a>
            </Button>
          </div>
          <Portrait className="max-w-sm" />
        </div>
      </section>

      <section className="grid items-center gap-14 px-6 py-12 sm:px-12 lg:grid-cols-[1fr_1.4fr] lg:px-20">
        <div aria-hidden="true" className="relative mx-auto w-full max-w-64">
          <Blobs top="teal" left="navy" right="coral" className="w-full">
            <span className="absolute top-1/2 left-1/2 grid aspect-square w-[42%] -translate-1/2 place-items-center rounded-full bg-card shadow-lg">
              <GraduationCap className="size-1/2 text-navy" strokeWidth={1.5} />
            </span>
          </Blobs>
          <Triangle className="top-[18%] right-0 size-5 rotate-12 text-teal" />
          <Dots className="-right-6 -bottom-5 w-16 text-teal" />
        </div>
        <div>
          <Heading tone="coral">Where I studied</Heading>
          <div className="mt-8 grid gap-4">
            <For each="e in site.data.education">
              <Card className="gap-1 border-none bg-sand px-6 shadow-none">
                <CardTitle className="text-xl leading-snug text-navy">
                  <h3>{"{{ e.school }}"}</h3>
                </CardTitle>
                <p>{"{{ e.field }}"}</p>
              </Card>
            </For>
          </div>
        </div>
      </section>

      <section className="relative px-6 py-12 sm:px-12 lg:px-20">
        <Heading tone="navy">My experience</Heading>
        <Dot className="top-24 right-[30%] size-2 text-navy max-sm:hidden" />
        <Triangle className="top-16 right-[14%] size-5 rotate-12 text-teal max-sm:hidden" />
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <For each="job in site.data.experience">
            <JobCard />
          </For>
        </div>
      </section>

      <section className="relative px-6 py-12 sm:px-12 lg:px-20">
        <Heading tone="coral">My skills</Heading>
        <Triangle filled className="top-16 right-[22%] size-6 rotate-90 text-coral max-sm:hidden" />
        <dl className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2">
          <For each="group in site.data.skills">
            <div>
              <dt className="font-semibold text-teal-ink">{"{{ group.title }}"}</dt>
              <dd className="mt-3 flex flex-wrap gap-2">
                <For each="item in group.items">
                  <Badge variant="secondary" className="px-3 py-1 text-sm">
                    {"{{ item }}"}
                  </Badge>
                </For>
              </dd>
            </div>
          </For>
        </dl>
      </section>

      <section className="px-6 pt-16 pb-20 sm:px-12 lg:px-20">
        <Heading>How I work</Heading>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          <For each="item in page.principles">
            <Card data-tone="{% cycle 'coral', 'teal', 'navy' %}" className="gap-2 border-none bg-tone px-6 text-tone-foreground shadow-md">
              <CardTitle className="text-xl leading-snug">
                <h3>{"{{ item.title }}"}</h3>
              </CardTitle>
              <p className="leading-relaxed">{"{{ item.text }}"}</p>
            </Card>
          </For>
        </div>
      </section>
    </>
  )
}
