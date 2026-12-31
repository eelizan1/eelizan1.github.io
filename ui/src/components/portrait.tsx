import { cn } from "@/lib/utils"
import { Blobs, Dot, Dots, Ring, Triangle } from "@/components/shapes"
import { url } from "@/lib/liquid"

/** Cut-out photo standing in front of the three circles. `accents` adds the larger shapes around it. */
export function Portrait({ accents, className }: { accents?: boolean; className?: string }) {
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
      {accents && (
        <div aria-hidden="true">
          <Dot className="top-[10%] left-[3%] size-16 text-navy sm:size-20" />
          <Ring className="top-[23%] left-[17%] size-8 text-coral sm:size-10" />
          <Dot className="top-[12%] right-[5%] size-12 text-coral sm:size-14" />
          <Ring className="top-[6%] right-0 size-9 text-navy sm:size-11" />
          <Dots className="-right-3 bottom-[6%] w-12 text-teal-ink sm:-right-6 sm:w-20" />
        </div>
      )}
    </div>
  )
}
