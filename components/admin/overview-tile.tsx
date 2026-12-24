import Link from "next/link"
import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

import { LinkPending } from "./link-pending"

// Khung chung của các ô ở Tổng quan (#172): ô nội dung, dòng bấm được, link sang màn của khu, câu khi rỗng.

/** `label`: tên vùng cho trình đọc màn hình. */
export function OverviewTile({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <section aria-label={label} className={cn("flex min-w-0 flex-col rounded-3xl bg-ad-s p-5 sm:p-6.5", className)}>
      {children}
    </section>
  )
}

/** Ô danh sách: tiêu đề, số lượng, một câu nói danh sách gồm những gì. */
export function OverviewList({
  title,
  count,
  hint,
  empty,
  more,
  children,
}: {
  title: string
  count: number
  hint: string
  empty: string
  more?: ReactNode
  children: ReactNode[]
}) {
  return (
    <OverviewTile label={title}>
      <h2 className="flex items-baseline justify-between gap-4 text-xl font-black">
        {title}
        {count ? <span className="text-base font-medium text-ad-m tabular-nums">{count}</span> : null}
      </h2>
      <p className="mt-0.5 mb-3 text-sm text-ad-m">{hint}</p>
      {children.length ? <ul className="mb-1">{children}</ul> : <OverviewEmpty>{empty}</OverviewEmpty>}
      {more ? <div className="mt-auto -mb-2">{more}</div> : null}
    </OverviewTile>
  )
}

/** Một dòng: tên và dòng phụ bên trái, `side` bên phải. Cả dòng là link; `href` null (loại mục lạ) thì chỉ hiện. */
export function OverviewRow({ href, title, sub, side }: { href: string | null; title: string; sub: string; side: ReactNode }) {
  const layout = "relative -mx-3 flex min-h-14 items-center justify-between gap-4 rounded-2xl px-3 py-2"
  const body = (
    <>
      <span className="min-w-0 wrap-anywhere">
        <span className="block leading-snug font-bold">{title}</span>
        <span className="block text-sm text-ad-m">{sub}</span>
      </span>
      <span className="shrink-0">{side}</span>
    </>
  )
  return (
    <li>
      {href ? (
        <Link href={href} className={cn(layout, "transition-colors duration-150 hover:bg-ad-s2")}>
          {body}
          <LinkPending />
        </Link>
      ) : (
        <div className={layout}>{body}</div>
      )}
    </li>
  )
}

export function OverviewLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="relative -mx-3 inline-flex min-h-11 items-center rounded-full px-3 font-medium text-ad-a hover:underline">
      {children}
      <LinkPending />
    </Link>
  )
}

export function OverviewEmpty({ children }: { children: ReactNode }) {
  return <p className="flex flex-1 items-center justify-center px-4 py-8 text-center text-ad-m">{children}</p>
}
