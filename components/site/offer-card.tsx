import { ChevronRight } from "lucide-react"

import { Card } from "@/components/ui/card"

type OfferCardProps = {
  title: string
  imageUrl?: string
}

export function OfferCard({ title, imageUrl }: OfferCardProps) {
  return (
    <Card className="group overflow-hidden rounded-lg border-vtn-border bg-white shadow-sm transition hover:border-vtn-blue/45 hover:shadow-[0_14px_34px_rgba(8,47,73,.12)]">
      {imageUrl ? (
        <img src={imageUrl} alt={`Minh họa ưu đãi: ${title}`} className="h-48 w-full object-cover saturate-[0.88]" />
      ) : (
        <div className="placeholder-block h-48" aria-hidden="true" />
      )}
      <div className="flex items-center gap-3 p-4 text-vtn-dark">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-normal text-vtn-red">Ưu đãi có điều kiện</p>
          <h3 className="mt-1 text-sm font-bold leading-snug">{title}</h3>
        </div>
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-vtn-blue-soft text-vtn-blue transition group-hover:bg-vtn-blue group-hover:text-white">
          <ChevronRight className="h-4 w-4" strokeWidth={2.4} />
        </span>
      </div>
    </Card>
  )
}
