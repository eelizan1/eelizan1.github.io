import { Mail, Phone } from "lucide-react"
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item"

const methods = [
  { label: "Email", href: "mailto:{{ site.email }}", value: "{{ site.email }}", Icon: Mail, tone: "bg-teal-ink text-white" },
  { label: "Phone", href: "tel:+1{{ site.phone | remove: '-' }}", value: "{{ site.phone }}", Icon: Phone, tone: "bg-coral text-navy" },
]

export function ContactList() {
  return (
    <ItemGroup className="grid gap-5 sm:grid-cols-2">
      {methods.map(({ label, href, value, Icon, tone }) => (
        <div role="listitem" key={label}>
          <Item asChild className="rounded-xl bg-wash p-6 shadow-md [a]:hover:bg-sand">
            <a href={href}>
              <ItemMedia className={`size-12 rounded-full ${tone}`}>
                <Icon className="size-5" aria-hidden="true" />
              </ItemMedia>
              <ItemContent>
                <ItemTitle className="text-base font-semibold text-navy">{label}</ItemTitle>
                <ItemDescription className="text-base break-all">{value}</ItemDescription>
              </ItemContent>
            </a>
          </Item>
        </div>
      ))}
    </ItemGroup>
  )
}
