"use client"

import { Check, ChevronsUpDown } from "lucide-react"
import { createContext, type ReactNode, useContext, useEffect, useId, useRef, useState } from "react"
import { toast } from "sonner"

import { ADMIN_THEMES, type AdminTheme } from "@/lib/admin/theme"
import { saveAdminThemeAction } from "@/lib/admin/theme-actions"
import { cn } from "@/lib/utils"

// Màu giao diện mỗi người tự chọn. `data-admin-theme` là thứ duy nhất CSS cần (app/admin-theme.css); server vẽ sẵn giá
// trị đã lưu nên màu đúng ngay từ lần vẽ đầu. Đổi màu: áp dụng ngay, lưu ở nền, lưu hỏng thì trả màu cũ.

const ThemeContext = createContext<{ theme: AdminTheme; choose: (theme: AdminTheme) => void } | null>(null)

function useAdminTheme() {
  const value = useContext(ThemeContext)
  if (!value) throw new Error("useAdminTheme phải nằm trong AdminThemeRoot")
  return value
}

export function AdminThemeRoot({ theme: saved, className, children }: { theme: AdminTheme; className?: string; children: ReactNode }) {
  const [theme, setTheme] = useState(saved)

  async function choose(next: AdminTheme) {
    if (next === theme) return
    const previous = theme
    setTheme(next)
    const result = await saveAdminThemeAction(next).catch(() => ({ ok: false }))
    if (result.ok) return
    setTheme(previous)
    toast.error("Chưa lưu được màu. Kiểm tra kết nối mạng rồi thử lại.")
  }

  return (
    <ThemeContext value={{ theme, choose }}>
      <div data-admin-theme={theme} className={className}>
        {children}
      </div>
    </ThemeContext>
  )
}

/** Ô mẫu: nền của theme với một chấm màu chính. */
function Swatch({ ground, primary }: { ground: string; primary: string }) {
  return (
    <span aria-hidden className="flex size-6.5 shrink-0 items-end justify-end rounded-[9px] border border-ad-in p-1" style={{ backgroundColor: ground }}>
      <span className="size-3 rounded-[5px]" style={{ backgroundColor: primary }} />
    </span>
  )
}

/** Danh sách bốn màu (radio của trình duyệt: phím mũi tên đổi màu). */
export function ThemeOptions({ large = false }: { large?: boolean }) {
  const { theme, choose } = useAdminTheme()
  const name = useId()
  return (
    <fieldset className="space-y-0.5">
      <legend className="sr-only">Màu giao diện</legend>
      {ADMIN_THEMES.map((option) => {
        const selected = option.id === theme
        return (
          <label
            key={option.id}
            className={cn(
              "flex items-center gap-3 rounded-[14px] px-3 text-ad-t transition-colors duration-150 has-focus-visible:outline-3 has-focus-visible:outline-ad-p",
              large ? "min-h-13 text-[17px]" : "min-h-11.5 text-[15px]",
              selected ? "bg-ad-soft font-bold" : "font-medium hover:bg-ad-s2",
            )}
          >
            <input type="radio" name={name} value={option.id} checked={selected} onChange={() => void choose(option.id)} className="sr-only" />
            <Swatch ground={option.ground} primary={option.primary} />
            <span className="flex-1">{option.label}</span>
            {selected ? <Check aria-hidden className="size-4.5 text-ad-a" /> : null}
          </label>
        )
      })}
    </fieldset>
  )
}

/** Nút "Màu: …" cuối menu trái, mở bảng chọn phía trên nút. */
export function ThemeMenu() {
  const { theme } = useAdminTheme()
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const panelId = useId()
  const current = ADMIN_THEMES.find((option) => option.id === theme)!

  useEffect(() => {
    if (!open) return
    function onPointerDown(event: PointerEvent) {
      if (!box.current?.contains(event.target as Node)) setOpen(false)
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return
      setOpen(false)
      button.current?.focus()
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [open])

  return (
    <div ref={box} className="relative">
      {open ? (
        <div id={panelId} className="absolute inset-x-0 bottom-full z-30 mb-2 animate-ad-up rounded-[20px] border border-ad-ln bg-ad-s p-2 shadow-ad-pop">
          <ThemeOptions />
        </div>
      ) : null}
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-12 w-full items-center gap-3 rounded-[14px] px-2.5 text-left text-[15px] font-medium text-ad-t transition-colors duration-150 hover:bg-ad-s2"
      >
        <Swatch ground={current.ground} primary={current.primary} />
        <span className="flex-1">Màu: {current.label}</span>
        <ChevronsUpDown aria-hidden className="size-4 text-ad-m" />
      </button>
    </div>
  )
}
