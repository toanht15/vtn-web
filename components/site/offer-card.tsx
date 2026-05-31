import Image from "next/image"
import { ChevronRight } from "lucide-react"

import { Card } from "@/components/ui/card"

const OFFER_IMAGES = [
  "1524178232363-1fb2b075b655",
  "1456406644174-8ddd4cd52a06",
  "1427504494785-3a9ca7044f45",
]

type OfferCardProps = {
  title: string
  index?: number
}

export function OfferCard({ title, index = 0 }: OfferCardProps) {
  return (
    <Card className="overflow-hidden rounded-2xl border-0 shadow-md">
      <div className="relative h-52">
        <Image
          src={`https://images.unsplash.com/photo-${OFFER_IMAGES[index % OFFER_IMAGES.length]}?w=500&q=75`}
          alt={title}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
      </div>
      <div className="flex items-center gap-3 bg-vtn-blue p-4 text-white">
        <h3 className="flex-1 text-sm font-black leading-snug">{title}</h3>
        <span className="grid h-[22px] w-[22px] shrink-0 place-items-center rounded-[5px] bg-vtn-lime">
          <ChevronRight className="h-3.5 w-3.5 text-vtn-blue" strokeWidth={2.5} />
        </span>
      </div>
    </Card>
  )
}
