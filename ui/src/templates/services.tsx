import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DataIcon } from "@/components/icons"

export function ServiceCard() {
  return (
    <Card data-tone="{% cycle 'teal', 'coral', 'navy' %}" className="relative gap-3 overflow-hidden border-none bg-tone py-8 text-tone-foreground shadow-md">
      <span aria-hidden="true" className="absolute -right-1/4 -bottom-1/3 h-3/4 w-full -rotate-12 rounded-[50%] bg-white/8" />
      <CardHeader className="relative">
        <DataIcon expr="s.icon" className="mb-3 size-10 stroke-[1.5]" />
        <CardTitle className="text-xl leading-snug">
          <h3>{"{{ s.title }}"}</h3>
        </CardTitle>
      </CardHeader>
      <CardContent className="relative leading-relaxed">{"{{ s.summary }}"}</CardContent>
    </Card>
  )
}
