import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { For, If, url } from "@/lib/liquid"

/** Usage: {% include post-list.html posts=site.posts limit=3 %} (limit is optional) */
export function PostList() {
  return (
    <>
      {"{%- assign n = include.limit | default: 1000 -%}"}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <For each="post in include.posts limit: n">
          <Card
            data-tone="{% cycle 'teal', 'coral', 'navy' %}"
            className="relative gap-4 overflow-hidden border-none bg-wash pt-0 shadow-md transition-shadow focus-within:ring-[3px] focus-within:ring-ring/50 hover:shadow-xl"
          >
            <p className="flex flex-wrap justify-between gap-x-4 bg-tone px-6 py-4 text-sm font-semibold text-tone-foreground">
              <time dateTime="{{ post.date | date_to_xmlschema }}">
                {'{{ post.date | date: site.minima.date_format }}'}
              </time>
              <If cond="post.reading_time">
                <span>{"{{ post.reading_time }}"}</span>
              </If>
            </p>
            <CardHeader>
              <CardTitle className="text-xl leading-snug text-navy">
                <h2>
                  <a href={url("post.url")} className="outline-none after:absolute after:inset-0">
                    {"{{ post.title | escape }}"}
                  </a>
                </h2>
              </CardTitle>
            </CardHeader>
            <CardContent className="leading-relaxed text-muted-foreground">
              {"{{ post.excerpt | strip_html | truncatewords: 40 }}"}
            </CardContent>
          </Card>
        </For>
      </div>
    </>
  )
}
