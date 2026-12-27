import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

type ShapeProps = { className?: string }

/** Grid of dots that shrink to the right, sized by width. */
export function Dots({ className }: ShapeProps) {
  const radii = [8, 6, 5, 2.5]
  return (
    <svg viewBox="0 0 84 64" fill="currentColor" className={cn("absolute", className)}>
      {[9, 32, 55].flatMap((y) =>
        radii.map((r, i) => <circle key={`${y}-${i}`} cx={9 + i * 23} cy={y} r={r} />),
      )}
    </svg>
  )
}

export function Triangle({ className, filled }: ShapeProps & { filled?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
      className={cn("absolute", className)}
    >
      <path d="M21 3v18L3 12Z" />
    </svg>
  )
}

/** Three-pointed dart from the mockup's margin. */
export function Dart({ className }: ShapeProps) {
  return (
    <svg viewBox="0 0 80 80" fill="currentColor" className={cn("absolute", className)}>
      <path d="M78 2 50 40 62 78 38 46 2 32 40 32Z" />
    </svg>
  )
}

export function Ring({ className }: ShapeProps) {
  return <span className={cn("absolute rounded-full border-2 border-current", className)} />
}

export function Dot({ className }: ShapeProps) {
  return <span className={cn("absolute rounded-full bg-current", className)} />
}

type Fill = "teal" | "coral" | "navy" | "sand"
const fills: Record<Fill, string> = {
  teal: "bg-teal",
  coral: "bg-coral",
  navy: "bg-navy",
  sand: "bg-sand",
}

/** Three overlapping circles: one on top, two below. Children sit in front. */
export function Blobs({
  top,
  left,
  right,
  className,
  children,
}: ShapeProps & { top: Fill; left: Fill; right: Fill; children?: ReactNode }) {
  return (
    <div className={cn("relative aspect-[10/9]", className)}>
      <span className={cn("absolute top-0 left-1/2 w-[55%] -translate-x-1/2 rounded-full aspect-square", fills[top])} />
      <span className={cn("absolute bottom-0 left-0 w-[55%] rounded-full aspect-square", fills[left])} />
      <span className={cn("absolute right-0 bottom-0 w-[55%] rounded-full aspect-square", fills[right])} />
      {children}
    </div>
  )
}

/** Shapes in the page margins, behind and around the white sheet. */
export function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden max-xl:hidden">
      <div className="absolute inset-y-0 left-1/2 w-[76rem] -translate-x-1/2">
        <Triangle className="top-[28rem] -left-16 size-12 text-teal" />
        <Dart className="top-[24rem] -right-20 size-20 text-navy/80" />
        <Ring className="top-[46rem] -right-8 size-16 text-coral" />
        <Dots className="top-[62rem] -left-24 w-24 text-teal" />
        <Triangle filled className="top-[78rem] -right-20 size-14 rotate-[200deg] text-teal/80" />
      </div>
    </div>
  )
}
