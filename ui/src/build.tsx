/** Renders the React components to the Jekyll layouts and includes at the repo root. */
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import type { ReactElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { unescapeLiquid } from "@/lib/liquid"
import { AboutLayout } from "./templates/about"
import { ContactList } from "./templates/contact-list"
import { DefaultLayout } from "./templates/default"
import { LandingLayout } from "./templates/landing"
import { PageLayout, PostLayout } from "./templates/page"
import { PostList } from "./templates/post-list"
import { ProjectCard } from "./templates/project-card"

const root = fileURLToPath(new URL("../../", import.meta.url))
const notice = "{%- comment -%}Generated from ui/src by `npm run build`. Do not edit by hand.{%- endcomment -%}\n"
const nested = "---\nlayout: default\n---\n"

function render(element: ReactElement) {
  // React adds preload hints for images; they would land in the middle of the body.
  const html = renderToStaticMarkup(element).replace(/<link rel="preload" as="image"[^>]*>/g, "")
  return unescapeLiquid(html) + "\n"
}

const files: Record<string, string> = {
  "_layouts/default.html": notice + "<!DOCTYPE html>\n" + render(<DefaultLayout />),
  "_layouts/landing.html": nested + notice + render(<LandingLayout />),
  "_layouts/about.html": nested + notice + render(<AboutLayout />),
  "_layouts/page.html": nested + notice + render(<PageLayout />),
  "_layouts/post.html": nested + notice + render(<PostLayout />),
  "_includes/post-list.html": notice + render(<PostList />),
  "_includes/project-card.html": notice + render(<ProjectCard />),
  "_includes/contact-list.html": notice + render(<ContactList />),
}

for (const [path, content] of Object.entries(files)) writeFileSync(root + path, content)

mkdirSync(root + "assets/fonts", { recursive: true })
for (const weight of [400, 600]) {
  const name = `selawik-latin-${weight}-normal.woff2`
  copyFileSync(fileURLToPath(import.meta.resolve(`@fontsource/selawik/files/${name}`)), `${root}assets/fonts/${name}`)
}
copyFileSync(fileURLToPath(new URL("../node_modules/@fontsource/selawik/LICENSE", import.meta.url)), `${root}assets/fonts/LICENSE-selawik.txt`)

console.log(`Wrote ${Object.keys(files).length} templates and the fonts.`)
