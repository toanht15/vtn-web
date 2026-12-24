import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

// Khung chờ khi chuyển trang (link-pending.tsx → PageContent): cùng dáng với màn sắp hiện, để nội dung tới không làm trang nhảy.

function Bar({ className }: { className?: string }) {
  return <div className={cn("h-3.5 animate-ad-pulse rounded-full bg-ad-ln", className)} />
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <div role="status" className="mx-auto max-w-310 animate-ad-fade">
      <span className="sr-only">Đang tải…</span>
      <div aria-hidden>{children}</div>
    </div>
  )
}

const WIDTHS = ["w-3/5", "w-2/5", "w-1/2", "w-2/5", "w-3/5", "w-1/2"]

export function ListSkeleton() {
  return (
    <Frame>
      <div className="space-y-3 px-1.5">
        <Bar className="h-8 w-48" />
        <Bar className="w-80 max-w-full" />
      </div>
      <div className="mt-6 flex gap-3 px-1.5">
        {["w-20", "w-28", "w-20", "w-32"].map((width, i) => (
          <Bar key={i} className={cn("h-10", width)} />
        ))}
      </div>
      <div className="mt-4 rounded-3xl bg-ad-s px-5 py-3">
        {WIDTHS.map((width, i) => (
          <div key={i} className="flex h-19 items-center gap-4 border-b border-ad-ln last:border-0">
            <div className="h-12.5 w-18 shrink-0 animate-ad-pulse rounded-xl bg-ad-ln" />
            <div className="flex-1 space-y-2.5">
              <Bar className={width} />
              <Bar className="h-3 w-24" />
            </div>
            <Bar className="w-24 max-md:hidden" />
            <Bar className="w-20" />
          </div>
        ))}
      </div>
    </Frame>
  )
}

export function EditorSkeleton() {
  return (
    <Frame>
      <div className="space-y-4 px-1.5">
        <Bar className="w-24" />
        <Bar className="h-8 w-96 max-w-full" />
      </div>
      <div className="mt-6 flex gap-3 px-1.5">
        {["w-32", "w-44", "w-20"].map((width, i) => (
          <Bar key={i} className={cn("h-10", width)} />
        ))}
      </div>
      <div className="mt-4 xl:grid xl:grid-cols-[minmax(0,1fr)_312px] xl:gap-5">
        <div className="space-y-7 rounded-3xl bg-ad-s p-5 sm:p-7.5">
          {["h-11.5", "h-11.5", "h-24", "h-24"].map((height, i) => (
            <div key={i} className="space-y-2.5">
              <Bar className="w-32" />
              <div className={cn("animate-ad-pulse rounded-[14px] bg-ad-ln", height)} />
            </div>
          ))}
        </div>
        <div className="h-56 rounded-3xl bg-ad-s p-6 max-xl:hidden">
          <Bar className="w-48" />
          <Bar className="mt-6 h-13" />
        </div>
      </div>
    </Frame>
  )
}
