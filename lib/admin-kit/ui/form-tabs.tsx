"use client"

import { type KeyboardEvent, type ReactNode, useId, useRef } from "react"

import { cn } from "@/lib/utils"

import { PILL_CLASS, PILL_OFF, PILL_ON } from "./pill"

// Tab chia nhóm trường của trang sửa (docs/admin-ui.md §4). Mọi tab nằm trong cùng một form và
// luôn được render (tab ẩn chỉ `hidden`): chuyển tab không mất dữ liệu đang sửa. Tab chứa trường đang lỗi
// có dấu đỏ.

export type FormTab = {
  id: string
  label: string
  /** Số mục của danh sách con, vd `Đợt (3)`. */
  count?: number
  /** Tên các trường nằm trong tab (để đánh dấu lỗi, chuyển tới tab có lỗi). */
  fields?: readonly string[]
  content: ReactNode
}

/** Tab đầu tiên chứa một trường đang lỗi. */
export function firstTabWithError(tabs: readonly Pick<FormTab, "id" | "fields">[], errors: Record<string, string>): string | null {
  return tabs.find((tab) => tab.fields?.some((field) => field in errors))?.id ?? null
}

export function FormTabs({
  tabs,
  active,
  onChange,
  errors,
  aside,
  children,
}: {
  tabs: readonly FormTab[]
  active: string
  onChange: (id: string) => void
  errors: Record<string, string>
  /** Cột phải (Lưu / Xuất bản, bản khách đang thấy). Màn dưới 1280px: xuống dưới form. */
  aside?: ReactNode
  /** Nội dung dưới các tab, cùng cột (Vùng nguy hiểm). */
  children?: ReactNode
}) {
  const base = useId()
  const refs = useRef(new Map<string, HTMLButtonElement>())

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0
    const target = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : index + step
    if (target === index || (!step && event.key !== "Home" && event.key !== "End")) return
    event.preventDefault()
    const next = tabs[(target + tabs.length) % tabs.length]
    onChange(next.id)
    refs.current.get(next.id)?.focus()
  }

  return (
    <div>
      {tabs.length > 1 ? (
        <div role="tablist" aria-label="Nhóm trường" className="no-scrollbar -mx-1 mb-4 flex gap-1 overflow-x-auto p-1">
          {tabs.map((tab, index) => {
            const selected = tab.id === active
            const hasError = tab.fields?.some((field) => field in errors) ?? false
            return (
              <button
                key={tab.id}
                ref={(node) => void (node ? refs.current.set(tab.id, node) : refs.current.delete(tab.id))}
                type="button"
                role="tab"
                id={`${base}-tab-${tab.id}`}
                aria-controls={`${base}-panel-${tab.id}`}
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => onChange(tab.id)}
                onKeyDown={(event) => onKeyDown(event, index)}
                className={cn(
                  PILL_CLASS,
                  selected ? PILL_ON : PILL_OFF,
                )}
              >
                {tab.label}
                {tab.count !== undefined ? ` (${tab.count})` : null}
                {hasError ? (
                  <>
                    <span aria-hidden className="size-2.5 rounded-full bg-ad-red" />
                    <span className="sr-only">(có lỗi)</span>
                  </>
                ) : null}
              </button>
            )
          })}
        </div>
      ) : null}
      <div className={cn(aside && "xl:grid xl:grid-cols-[minmax(0,1fr)_312px] xl:items-start xl:gap-5")}>
        <div className="min-w-0">
          {tabs.map((tab) => (
            <div
              key={tab.id}
              role={tabs.length > 1 ? "tabpanel" : undefined}
              id={`${base}-panel-${tab.id}`}
              aria-labelledby={tabs.length > 1 ? `${base}-tab-${tab.id}` : undefined}
              hidden={tab.id !== active}
              className="animate-ad-up"
            >
              {tab.content}
            </div>
          ))}
          {children}
        </div>
        {aside}
      </div>
    </div>
  )
}
