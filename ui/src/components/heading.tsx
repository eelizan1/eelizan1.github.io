import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

const tones = {
  teal: "text-teal-ink [&>svg]:text-coral",
  coral: "text-coral-ink [&>svg]:text-teal",
  navy: "text-navy [&>svg]:text-coral",
}

/** Section title with the mockup's tapered brush stroke underneath. */
export function Heading({
  as: Tag = "h2",
  tone = "teal",
  className,
  children,
}: {
  as?: "h1" | "h2"
  tone?: keyof typeof tones
  className?: string
  children: ReactNode
}) {
  return (
    <Tag
      className={cn(
        "relative w-fit pb-2 font-semibold tracking-tight",
        Tag === "h1" ? "text-4xl sm:text-5xl" : "text-3xl sm:text-4xl",
        tones[tone],
        className,
      )}
    >
      {children}
      <svg
        viewBox="0 0 200 8"
        preserveAspectRatio="none"
        fill="currentColor"
        aria-hidden="true"
        className="absolute -bottom-0.5 left-0 h-2 w-[108%] max-w-none"
      >
        <path d="M0 5C60 1 140 0 200 1 140 3 60 5 0 8Z" />
      </svg>
    </Tag>
  )
}
