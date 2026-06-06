import { ChevronRight } from "lucide-react"

import { Card } from "@/components/ui/card"

type OfferCardProps = {
  title: string
  imageUrl?: string
}

export function OfferCard({ title, imageUrl }: OfferCardProps) {
  return (
    <Card className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-[box-shadow,transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
      {imageUrl ? (
        <img src={imageUrl} alt="" className="h-52 w-full object-cover" />
      ) : (
        <div className="placeholder-block h-52" />
      )}
      <div className="flex items-center gap-3 bg-vtn-purple p-4 text-white">
        <h3 className="flex-1 text-sm font-semibold leading-snug">{title}</h3>
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-vtn-lime">
          <ChevronRight className="h-3.5 w-3.5 text-vtn-purple" strokeWidth={2.5} />
        </span>
      </div>
    </Card>
  )
}
