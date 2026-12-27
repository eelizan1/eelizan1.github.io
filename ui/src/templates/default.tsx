import { MapPin, Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import { GitHubIcon, LinkedInIcon } from "@/components/icons"
import { Backdrop } from "@/components/shapes"
import { For, If, url } from "@/lib/liquid"

function NavLinks({ className }: { className: string }) {
  return (
    <For each="path in site.header_pages">
      {'{%- assign link = site.pages | where: "path", path | first -%}'}
      <a
        href={url("link.url")}
        aria-current={"{% if page.url == link.url or link.url != '/' and page.url contains link.url %}page{% else %}false{% endif %}" as "page"}
        className={className}
      >
        {"{{ link.title | escape }}"}
      </a>
    </For>
  )
}

function Header() {
  return (
    <header className="relative z-20 flex items-center justify-between gap-6 px-6 py-6 sm:px-12 lg:px-20 lg:pt-10">
      <a href={url('"/"')} className="rounded-sm text-2xl font-semibold tracking-tight text-navy">
        {"{{ site.title | escape }}"}
      </a>
      <nav aria-label="Main" className="flex gap-8 max-md:hidden">
        <NavLinks className="rounded-sm border-b-2 border-transparent pb-1 text-navy transition-colors hover:border-coral aria-[current=page]:border-teal" />
      </nav>
      <details className="group relative md:hidden">
        <Button asChild variant="ghost" size="icon-lg">
          <summary aria-label="Menu" className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
            <Menu className="size-6" aria-hidden="true" />
          </summary>
        </Button>
        <nav aria-label="Main" className="absolute right-0 mt-2 flex w-44 flex-col rounded-lg border bg-popover p-2 shadow-lg">
          <NavLinks className="rounded-md px-3 py-2.5 hover:bg-accent aria-[current=page]:font-semibold aria-[current=page]:text-teal-ink" />
        </nav>
      </details>
    </header>
  )
}

function Footer() {
  return (
    <footer className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 border-t px-6 py-6 text-sm text-muted-foreground">
      <If cond="site.minima.social_links.github">
        <Button asChild variant="ghost" size="icon">
          <a href="https://github.com/{{ site.minima.social_links.github }}" aria-label="GitHub">
            <GitHubIcon />
          </a>
        </Button>
      </If>
      <If cond="site.minima.social_links.linkedin">
        <Button asChild variant="ghost" size="icon">
          <a href="https://www.linkedin.com/in/{{ site.minima.social_links.linkedin }}" aria-label="LinkedIn">
            <LinkedInIcon />
          </a>
        </Button>
      </If>
      <If cond="site.location">
        <span className="flex items-center gap-1.5">
          <MapPin className="size-4" aria-hidden="true" />
          {"{{ site.location }}"}
        </span>
      </If>
    </footer>
  )
}

export function DefaultLayout() {
  return (
    <html lang="{{ page.lang | default: site.lang | default: 'en' }}">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#f2dfcb" />
        {"{%- seo -%}"}
        {/* The build time keeps a cached stylesheet from being used with newer pages. */}
        <link rel="stylesheet" href={`${url('"/assets/site.css"')}?v={{ site.time | date: "%s" }}`} />
        {"{%- feed_meta -%}"}
      </head>
      <body className="relative isolate min-h-screen bg-background px-3 py-3 font-sans text-foreground antialiased sm:px-6 sm:py-12">
        <a
          href="#content"
          className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:absolute focus:top-4 focus:left-4"
        >
          Skip to content
        </a>
        <Backdrop />
        <div className="relative mx-auto max-w-6xl">
          <div aria-hidden="true" className="pointer-events-none absolute -top-9 -left-20 z-10 h-32 w-32 max-xl:hidden">
            <span className="absolute bottom-0 left-2 size-18 rounded-full bg-teal" />
            <span className="absolute top-0 left-0 size-18 rounded-full bg-coral" />
            <span className="absolute top-5 right-0 size-18 rounded-full bg-navy" />
          </div>
          <div className="relative overflow-clip rounded-3xl bg-card shadow-2xl shadow-navy/20 sm:rounded-[2rem]">
            <Header />
            <main id="content">{"{{ content }}"}</main>
            <Footer />
          </div>
        </div>
      </body>
    </html>
  )
}
