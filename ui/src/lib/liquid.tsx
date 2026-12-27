import type { ReactNode } from "react"

/**
 * The components here render once, at build time, into Jekyll templates. Any
 * prop or text can therefore hold a Liquid tag, such as "{{ page.title }}",
 * and Jekyll fills it in when it builds the site.
 */

/** Wraps children in a Liquid loop: <For each="job in site.data.experience">. */
export function For({ each, children }: { each: string; children: ReactNode }) {
  return (
    <>
      {`{%- for ${each} -%}`}
      {children}
      {"{%- endfor -%}"}
    </>
  )
}

/** Renders children only when the Liquid condition holds. */
export function If({ cond, children }: { cond: string; children: ReactNode }) {
  return (
    <>
      {`{%- if ${cond} -%}`}
      {children}
      {"{%- endif -%}"}
    </>
  )
}

/** Root-relative URL that respects `baseurl`. Pass a Liquid expression or a quoted path. */
export const url = (expr: string) => `{{ ${expr} | relative_url }}`

/** React escapes quotes and brackets, which Liquid needs verbatim inside its tags. */
export function unescapeLiquid(html: string) {
  return html.replace(/\{\{.*?\}\}|\{%.*?%\}/gs, (tag) =>
    tag
      .replaceAll("&quot;", '"')
      .replaceAll("&#x27;", "'")
      .replaceAll("&lt;", "<")
      .replaceAll("&gt;", ">")
      .replaceAll("&amp;", "&"),
  )
}
