import type { HTMLAttributes } from "react"
import { ChevronRight } from "lucide-react"

import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type OfferCardProps = {
  title: string
  imageUrl?: string
  tooltipTitle?: string
} & HTMLAttributes<HTMLDivElement>

export function OfferCard({ title, imageUrl, tooltipTitle, className, onClick, onKeyDown, role, tabIndex, ...props }: OfferCardProps) {
  return (
    <Card
      className={cn(
        "group flex h-full min-h-[316px] flex-col overflow-hidden rounded-2xl border-blue-100/80 bg-white/95 transition-[box-shadow,transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-blue-300/70 hover:shadow-[0_14px_32px_rgba(30,64,175,.14)]",
        onClick && "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        className,
      )}
      role={onClick ? "button" : role}
      tabIndex={onClick ? 0 : tabIndex}
      title={tooltipTitle}
      onClick={onClick}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (!onClick || event.defaultPrevented) return
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault()
          event.currentTarget.click()
        }
      }}
      {...props}
    >
      {imageUrl ? (
        <div className="relative h-52 shrink-0 overflow-hidden">
          <img
            src={imageUrl}
            alt={title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-vtn-primary/22 via-transparent to-transparent opacity-80" />
        </div>
      ) : (
        <div className="placeholder-block h-52 shrink-0" />
      )}
      <div className="primary-panel flex flex-1 items-center gap-3 p-4 text-white">
        <h3 className="line-clamp-3 min-h-[54px] flex-1 text-sm font-semibold leading-snug">{title}</h3>
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-vtn-secondary transition group-hover:translate-x-0.5">
          <ChevronRight className="h-3.5 w-3.5 text-vtn-primary" strokeWidth={2.5} />
        </span>
      </div>
    </Card>
  )
}
