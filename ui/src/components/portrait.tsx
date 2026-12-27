import { cn } from "@/lib/utils"
import { Blobs, Dot, Triangle } from "@/components/shapes"
import { url } from "@/lib/liquid"

const tagTones = {
  navy: "bg-navy text-white",
  coral: "bg-coral text-navy",
  teal: "bg-teal-ink text-white",
}

/** Speech-bubble label, such as "Experience / 7+ years". */
function Tag({
  label,
  value,
  tone,
  tail,
  className,
}: {
  label: string
  value: string
  tone: keyof typeof tagTones
  tail: "left" | "right"
  className?: string
}) {
  return (
    <div className={cn("absolute rounded-md px-3.5 py-2 text-sm leading-tight shadow-md", tagTones[tone], className)}>
      <span className="block font-semibold">{label}</span>
      <span className="block">{value}</span>
      <span
        aria-hidden="true"
        className={cn(
          "absolute -bottom-2 h-3 w-4 bg-inherit",
          tail === "right" ? "right-3 [clip-path:polygon(0_0,100%_0,100%_100%)]" : "left-3 [clip-path:polygon(0_0,100%_0,0_100%)]",
        )}
      />
    </div>
  )
}

/** Cut-out photo standing in front of the three circles. */
export function Portrait({ highlights, className }: { highlights?: boolean; className?: string }) {
  return (
    <div className={cn("relative mx-auto w-full max-w-md", className)}>
      <Blobs top="teal" left="sand" right="coral" className="w-full">
        <img
          src={url('"/assets/images/enrico-cutout.webp"')}
          alt="Enrico Elizan, smiling with arms crossed"
          width={456}
          height={568}
          className="absolute bottom-0 left-1/2 h-[104%] w-auto max-w-none -translate-x-1/2"
        />
      </Blobs>
      <div aria-hidden="true">
        <Triangle className="-top-4 left-[12%] size-6 rotate-45 text-teal" />
        <Triangle filled className="top-[34%] -right-1 size-4 rotate-12 text-sand" />
        <Dot className="top-[42%] left-0 size-3 text-coral" />
      </div>
      {highlights && (
        <>
          <Tag tone="navy" tail="right" className="top-[8%] left-0 sm:-left-4" label="{{ page.highlights[0].label }}" value="{{ page.highlights[0].value }}" />
          <Tag tone="coral" tail="left" className="top-[14%] right-0 sm:-right-4" label="{{ page.highlights[1].label }}" value="{{ page.highlights[1].value }}" />
          <Tag tone="teal" tail="left" className="right-0 bottom-[12%] sm:-right-6" label="{{ page.highlights[2].label }}" value="{{ page.highlights[2].value }}" />
        </>
      )}
    </div>
  )
}
