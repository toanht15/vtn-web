"use client"

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react"
import type { ReactNode } from "react"

import { Button } from "@/lib/admin-kit/ui/button"

// Danh sách con sửa tại chỗ mà mỗi phần tử có nhiều ô (slide của Headbanner, câu hỏi FAQ, mạng xã hội): mỗi phần tử một
// thẻ có Lên / Xuống / Bỏ, nút thêm ở dưới (docs/admin-ui.md §4 → Danh sách con).

/** Đổi chỗ phần tử `index` với phần tử kề (`delta` = -1 lên, 1 xuống). */
export function moved<T>(list: readonly T[], index: number, delta: number): T[] {
  const next = list.slice()
  const [item] = next.splice(index, 1)
  next.splice(index + delta, 0, item)
  return next
}

export function SubListItem({
  name,
  heading,
  removeLabel = "Bỏ",
  index,
  count,
  onMove,
  onRemove,
  children,
}: {
  /** Tên phần tử, vd "Câu hỏi" → vùng "Câu hỏi 2", nút "Bỏ câu hỏi 2". */
  name: string
  /** Tiêu đề hiện trên thẻ. Mặc định "<tên> <số thứ tự>". */
  heading?: ReactNode
  removeLabel?: string
  index: number
  count: number
  onMove: (delta: number) => void
  onRemove: () => void
  children: ReactNode
}) {
  const label = `${name} ${index + 1}`
  const lower = label.toLowerCase()
  // Màn hẹp chỉ còn icon (vẫn đủ 44px), để ba nút nằm cùng hàng với tiêu đề.
  const button = "max-sm:size-11 max-sm:px-0"
  return (
    <section aria-label={label} className="rounded-3xl bg-ad-s p-5 sm:p-7.5">
      <header className="mb-5 flex items-center gap-1 sm:-mt-1.5">
        <h2 className="mr-auto min-w-0 text-[17px] font-black">{heading ?? label}</h2>
        <Button type="button" variant="ghost" className={button} disabled={index === 0} onClick={() => onMove(-1)} aria-label={`Đưa ${lower} lên trước`}>
          <ArrowUp aria-hidden />
          <span className="max-sm:hidden">Lên</span>
        </Button>
        <Button type="button" variant="ghost" className={button} disabled={index === count - 1} onClick={() => onMove(1)} aria-label={`Đưa ${lower} xuống sau`}>
          <ArrowDown aria-hidden />
          <span className="max-sm:hidden">Xuống</span>
        </Button>
        <Button type="button" variant="ghost" className={`${button} text-ad-red hover:bg-ad-red/8`} onClick={onRemove} aria-label={`Bỏ ${lower}`}>
          <Trash2 aria-hidden />
          <span className="max-sm:hidden">{removeLabel}</span>
        </Button>
      </header>
      <div className="space-y-6">{children}</div>
    </section>
  )
}

export function SubListAdd({ label, disabled, hint, onClick }: { label: string; disabled: boolean; hint: string; onClick: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <Button type="button" variant="soft" disabled={disabled} onClick={onClick}>
        <Plus aria-hidden />
        {label}
      </Button>
      <p className="text-sm text-ad-m">{hint}</p>
    </div>
  )
}

export function SubListEmpty({ children }: { children: ReactNode }) {
  return <p className="rounded-3xl bg-ad-s px-6 py-10 text-center text-ad-m">{children}</p>
}
