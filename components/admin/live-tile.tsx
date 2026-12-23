import { ExternalLink } from "lucide-react"

import { Button } from "@/lib/admin-kit/ui/button"
import { cn } from "@/lib/utils"

/** Ô "Khách đang thấy trên site" ở cột phải trang sửa: bản đang chạy, không phải bản đang sửa. */
export function LiveTile({
  image,
  title,
  meta,
  urgent,
  differs,
  href,
}: {
  image?: string
  title: string
  meta?: string
  /** `meta` cần chú ý (vd còn 7 ngày trở xuống). */
  urgent?: boolean
  /** Bản đang sửa khác bản này. */
  differs: boolean
  href: string
}) {
  return (
    <section aria-label="Khách đang thấy trên site" className="rounded-3xl bg-ad-s p-3.5 max-xl:mt-5">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element -- ảnh xem nhanh, đã là biến thể nhỏ
        <img src={image} alt="" className="mb-3.5 h-48 w-full rounded-2xl bg-ad-ln object-cover object-[50%_24%]" />
      ) : null}
      <div className="px-2.5 pb-2">
        <p className="text-sm text-ad-m">Khách đang thấy trên site</p>
        <p className="mt-0.5 text-[17px] leading-snug font-bold">{title}</p>
        {meta ? <p className={cn("mt-1 text-sm", urgent ? "font-medium text-ad-red" : "text-ad-m")}>{meta}</p> : null}
        {differs ? <p className="mt-2.5 text-sm font-medium text-ad-a">Khác với bản bạn đang sửa.</p> : null}
        <Button asChild variant="outline" className="mt-3.5 w-full">
          <a href={href} target="_blank" rel="noreferrer">
            <ExternalLink aria-hidden />
            Mở trang trên site
          </a>
        </Button>
      </div>
    </section>
  )
}
