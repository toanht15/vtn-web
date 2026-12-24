import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

/** `<h1>` của mọi màn admin. */
export function PageTitle({ children, className }: { children: ReactNode; className?: string }) {
  return <h1 className={cn("text-[28px] leading-tight font-black tracking-[-0.01em] break-words lg:text-[34px]", className)}>{children}</h1>
}

/** Link về màn danh sách, trên tiêu đề của mọi trang con. */
export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <nav aria-label="Breadcrumb">
      <Link href={href} className="-ml-1 inline-flex min-h-11 items-center gap-1.5 rounded-full px-1 font-medium text-ad-a hover:underline">
        <ArrowLeft aria-hidden className="size-4.5" />
        {children}
      </Link>
    </nav>
  )
}

/** Đầu màn: tiêu đề, một câu giải thích, hành động chính bên phải. */
export function PageHeader({ title, hint, children }: { title: string; hint?: ReactNode; children?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 px-1.5">
      <div className="space-y-1">
        <PageTitle>{title}</PageTitle>
        {hint ? <p className="text-base text-ad-m">{hint}</p> : null}
      </div>
      {children ? <div className="flex flex-wrap gap-2.5">{children}</div> : null}
    </header>
  )
}
