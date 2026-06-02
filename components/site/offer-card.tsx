import { ChevronRight } from "lucide-react"
import Image from "next/image"

import { Card } from "@/components/ui/card"

type OfferCardProps = {
  title: string
  imageUrl?: string
}

export function OfferCard({ title, imageUrl }: OfferCardProps) {
  return (
    <Card className="interactive-card overflow-hidden rounded-[8px] border-vtn-blue/10 shadow-none">
      {imageUrl ? (
        <div className="media-frame relative h-52 rounded-none">
          <Image
            src={imageUrl}
            alt={`Minh họa ưu đãi: ${title}`}
            fill
            sizes="(min-width: 768px) 33vw, 100vw"
            className="media-img"
          />
        </div>
      ) : (
        <div className="grid h-52 place-items-center bg-vtn-soft px-6 text-center text-sm font-bold text-vtn-blue">
          Thông tin ưu đãi cần được xác nhận
        </div>
      )}
      <div className="flex items-center gap-3 bg-white p-4 text-vtn-dark">
        <div className="min-w-0 flex-1">
          <span className="inline-flex rounded-full bg-vtn-soft px-3 py-1 text-[11px] font-black text-vtn-blue">
            Cần xác nhận điều kiện
          </span>
          <h3 className="mt-3 text-sm font-black leading-snug">{title}</h3>
        </div>
        <span className="grid h-[28px] w-[28px] shrink-0 place-items-center rounded-full bg-vtn-blue text-white">
          <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
        </span>
      </div>
    </Card>
  )
}
