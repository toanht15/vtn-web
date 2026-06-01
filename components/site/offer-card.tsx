import { ChevronRight } from "lucide-react"

import { Card } from "@/components/ui/card"

type OfferCardProps = {
  title: string
  imageUrl?: string
}

export function OfferCard({ title, imageUrl }: OfferCardProps) {
  return (
    <Card className="group cursor-pointer overflow-hidden rounded-2xl border border-vtn-line shadow-[var(--shadow-sm)] transition-all hover:-translate-y-1 hover:shadow-[var(--shadow-lg)]">
      <div className="overflow-hidden">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt=""
            className="h-52 w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="placeholder-block h-52" />
        )}
      </div>
      <div className="flex items-center gap-3 bg-vtn-blue p-4 text-white">
        <h3 className="flex-1 text-sm font-bold leading-snug">{title}</h3>
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-vtn-lime transition-transform group-hover:translate-x-0.5">
          <ChevronRight className="h-4 w-4 text-vtn-dark" strokeWidth={2.5} />
        </span>
      </div>
    </Card>
  )
}
