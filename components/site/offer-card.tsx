import { ChevronRight } from "lucide-react"

import { Card } from "@/components/ui/card"

type OfferCardProps = {
  title: string
}

export function OfferCard({ title }: OfferCardProps) {
  return (
    <Card className="overflow-hidden rounded-2xl border-0 shadow-md">
      <div className="placeholder-block h-52" />
      <div className="flex items-center gap-3 bg-vtn-purple p-4 text-white">
        <h3 className="flex-1 text-sm font-black leading-snug">{title}</h3>
        <span className="grid h-[22px] w-[22px] shrink-0 place-items-center rounded-[5px] bg-vtn-lime">
          <ChevronRight className="h-3.5 w-3.5 text-vtn-purple" strokeWidth={2.5} />
        </span>
      </div>
    </Card>
  )
}
