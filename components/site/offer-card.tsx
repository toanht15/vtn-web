import { ArrowUpRight, ChevronRight } from "lucide-react"
import Link from "next/link"

import { Card } from "@/components/ui/card"
import type { ImageAsset } from "@/lib/types"
import { cn } from "@/lib/utils"

type OfferCardProps = {
  title: string
  image?: ImageAsset
  meta?: string
  tag?: string
  href?: string
  variant?: "default" | "compact" | "feature"
}

export function OfferCard({
  title,
  image,
  meta = "Ưu đãi",
  tag,
  href,
  variant = "default",
}: OfferCardProps) {
  const content = (
    <Card
      className={cn(
        "soft-card group h-full overflow-hidden border bg-white shadow-none",
        href && "cursor-pointer",
        variant === "compact" && "grid grid-cols-[112px_1fr]",
        variant === "feature" && "md:grid md:grid-cols-[1.08fr_.92fr]",
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden bg-slate-100",
          variant === "compact" ? "h-full min-h-[128px]" : "h-52",
          variant === "feature" && "h-64 md:h-full",
        )}
      >
        {image ? (
          <img
            src={image.src}
            alt={image.alt}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.025]"
          />
        ) : (
          <div className="placeholder-block h-full" aria-hidden="true" />
        )}
        {tag ? (
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-black text-vtn-purple shadow-sm">
            {tag}
          </span>
        ) : null}
      </div>

      <div className={cn("flex min-w-0 flex-col gap-3 p-5", variant === "compact" && "p-4")}>
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] font-black uppercase text-vtn-purple">{meta}</span>
          {href ? (
            <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-vtn-purple" />
          ) : (
            <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
          )}
        </div>
        <h3
          className={cn(
            "text-[15px] font-black leading-snug text-slate-950",
            variant === "feature" && "text-lg",
          )}
        >
          {title}
        </h3>
      </div>
    </Card>
  )

  if (!href) return content

  return (
    <Link href={href} className="block h-full focus-visible:rounded-lg">
      {content}
    </Link>
  )
}
