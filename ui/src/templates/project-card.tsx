import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { For, If, url } from "@/lib/liquid"

/** Usage: {% include project-card.html project=p %} */
export function ProjectCard() {
  return (
    <>
      {"{%- assign p = include.project -%}"}
      <Card className="gap-0 overflow-hidden border-none bg-wash py-0 shadow-md lg:grid lg:grid-cols-[1fr_1.25fr]">
        <If cond="p.image">
          {/* The box sets the size, not the image: WebKit stretches an image with a percentage height to the whole card. */}
          <div className="relative aspect-[6/5] bg-sand lg:aspect-auto lg:min-h-96">
            <img
              src={url("p.image")}
              alt="{{ p.image_alt | escape }}"
              loading="lazy"
              className="absolute inset-0 size-full object-cover"
            />
          </div>
        </If>
        <div className="flex flex-col justify-center gap-5 py-8">
          <CardHeader>
            <CardDescription className="font-semibold text-coral-ink">
              {"{{ p.kicker }}{% if p.year %} · {{ p.year }}{% endif %}"}
            </CardDescription>
            <CardTitle className="text-2xl text-navy">
              <h3>{"{{ p.title }}"}</h3>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <p className="leading-relaxed text-muted-foreground">{"{{ p.summary }}"}</p>
            <If cond="p.stack">
              <ul className="flex flex-wrap gap-2">
                <For each="t in p.stack">
                  <li>
                    <Badge variant="secondary">{"{{ t }}"}</Badge>
                  </li>
                </For>
              </ul>
            </If>
          </CardContent>
          <CardFooter className="flex-wrap gap-3">
            <If cond="p.writeup">
              <Button asChild>
                <a href={url("p.writeup")}>Read the write-up</a>
              </Button>
            </If>
            <If cond="p.link">
              <Button asChild variant="outline">
                <a href="{{ p.link }}">Visit project</a>
              </Button>
            </If>
          </CardFooter>
        </div>
      </Card>
    </>
  )
}
