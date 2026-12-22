import type { HTMLAttributes } from "react"

import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type OfferCardProps = {
  title: string
  imageUrl?: string
  tooltipTitle?: string
  /** Icon mũi tên; mỗi section dùng một asset riêng (HOME-06 / COURSE-06). */
  iconSrc?: string
} & HTMLAttributes<HTMLDivElement>

export function OfferCard({ title, imageUrl, tooltipTitle, iconSrc = "/home/arrow-home06-button.svg", className, onClick, onKeyDown, role, tabIndex, ...props }: OfferCardProps) {
  return (
    <Card
      className={cn(
        "group flex aspect-square h-full flex-col overflow-hidden rounded-[18px] border-0 bg-vtn-primary transition-[box-shadow,transform] duration-200 hover:-translate-y-1.5 hover:shadow-[0_14px_30px_rgba(82,70,242,.35)]",
        onClick && "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        className,
      )}
      role={onClick ? "button" : role}
      tabIndex={onClick ? 0 : tabIndex}
      title={tooltipTitle}
      onClick={onClick}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (!onClick || event.defaultPrevented) return
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault()
          event.currentTarget.click()
        }
      }}
      {...props}
    >
      {imageUrl ? (
        <div className="relative aspect-[3/2] shrink-0 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt={title}
            width={600}
            height={400}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-vtn-primary/22 via-transparent to-transparent opacity-80" />
        </div>
      ) : (
        <div className="placeholder-block h-52 shrink-0" />
      )}
      <div className="flex flex-1 flex-col bg-vtn-primary px-[26px] pb-[14px] pl-[30px] pt-[22px] text-white">
        <h3 className="line-clamp-2 text-[18px] font-black leading-[1.2]">{title}</h3>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={iconSrc}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="mt-auto h-[30px] w-[30px] self-end transition group-hover:translate-x-1"
        />
      </div>
    </Card>
  )
}
