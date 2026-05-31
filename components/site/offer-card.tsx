import { ChevronRight } from "lucide-react"
import Image from "next/image"

import { Card } from "@/components/ui/card"

type OfferCardProps = {
  title: string
  image?: string
  imageAlt?: string
}

export function OfferCard({ title, image = "/images/generated/offer-consulting.webp", imageAlt = "Ưu đãi khóa học tại Việt Tinh Nguyên" }: OfferCardProps) {
  return (
    <Card className="overflow-hidden rounded-2xl border-0 shadow-md">
      <div className="relative h-52 overflow-hidden bg-vtn-lavender">
        <Image
          src={image}
          alt={imageAlt}
          fill
          className="object-cover"
          sizes="(min-width: 768px) 33vw, 100vw"
        />
      </div>
      <div className="flex items-center gap-3 bg-vtn-purple p-4 text-white">
        <h3 className="flex-1 text-sm font-black leading-snug">{title}</h3>
        <span className="grid h-[22px] w-[22px] shrink-0 place-items-center rounded-[5px] bg-vtn-lime">
          <ChevronRight className="h-3.5 w-3.5 text-vtn-purple" strokeWidth={2.5} />
        </span>
      </div>
    </Card>
  )
}
