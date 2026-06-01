import { ChevronRight } from "lucide-react"
import Image from "next/image"

type OfferCardProps = {
  title: string
  imageUrl?: string
  meta?: string
}

export function OfferCard({ title, imageUrl, meta = "Ưu đãi tuyển sinh" }: OfferCardProps) {
  return (
    <article className="bezel group h-full overflow-hidden motion-smooth hover:-translate-y-1">
      <div className="bezel-core h-full overflow-hidden">
        {imageUrl ? (
          <Image src={imageUrl} alt="" width={700} height={460} unoptimized className="h-52 w-full object-cover" />
        ) : (
          <div className="placeholder-block h-52" />
        )}
        <div className="flex min-h-[150px] flex-col justify-between gap-5 p-5">
          <div>
            <p className="text-[11px] font-black uppercase text-vtn-blue">{meta}</p>
            <h3 className="mt-3 text-[16px] font-black leading-snug text-vtn-dark">{title}</h3>
          </div>
          <span className="ml-auto grid h-9 w-9 shrink-0 place-items-center rounded-full bg-vtn-lime text-vtn-blue transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-1 group-hover:-translate-y-[1px] group-hover:scale-105">
            <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
          </span>
        </div>
      </div>
    </article>
  )
}
