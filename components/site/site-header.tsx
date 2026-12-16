"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { useDialogFocus } from "@/components/site/use-dialog-focus"
import { useSiteSettings } from "@/components/site/site-settings"

/** Logo wordmark đã chứa sẵn chữ "Việt Tinh Nguyên" nên không viết lại bằng text. */
function NavLogo({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      className="shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-primary focus-visible:ring-offset-2"
      href="/"
      onClick={onClick}
      aria-label="Việt Tinh Nguyên — về trang chủ"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/navigation/logo-nav.svg" alt="Việt Tinh Nguyên" className="block h-8 w-auto" />
    </Link>
  )
}

export function SiteHeader() {
  const pathname = usePathname()
  const { navItems } = useSiteSettings()
  const [menuOpen, setMenuOpen] = useState(false)
  // Trang con (vd /blog/<bài>) vẫn tô sáng mục cha trên menu.
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`))
  const menuDialogRef = useDialogFocus<HTMLDivElement>(menuOpen, () => setMenuOpen(false))

  // Khoá scroll body khi drawer mở (spec Navigation → Menu mobile).
  useEffect(() => {
    if (!menuOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previous
    }
  }, [menuOpen])

  return (
    <>
      <header className="site-header">
        <NavLogo />

        {/* Desktop nav — ẩn dưới 860px */}
        <nav className="site-nav max-[860px]:hidden" aria-label="Điều hướng chính">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(isActive(item.href) && "active")}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Hamburger — hiện dưới 860px */}
        <button
          className="has-tooltip hamburger-btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-primary focus-visible:ring-offset-2"
          onClick={() => setMenuOpen(true)}
          aria-label="Mở menu điều hướng"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          title="Mở menu điều hướng"
          data-tooltip="Mở menu"
        >
          <Menu className="h-6 w-6" />
        </button>
      </header>

      {/* Drawer mobile — trượt từ phải, có overlay */}
      {menuOpen && (
        <div
          id="mobile-menu"
          ref={menuDialogRef}
          className="fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Menu điều hướng"
          tabIndex={-1}
        >
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />

          <div className="mobile-drawer relative ml-auto flex h-full w-72 flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <NavLogo onClick={() => setMenuOpen(false)} />
              <button
                className="has-tooltip grid h-10 w-10 place-items-center rounded-full text-vtn-ink transition hover:bg-vtn-bg hover:text-vtn-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-primary"
                onClick={() => setMenuOpen(false)}
                aria-label="Đóng menu"
                title="Đóng menu"
                data-tooltip="Đóng menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex flex-col gap-1 p-4" aria-label="Điều hướng chính">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn(
                    "rounded-xl px-4 py-3 text-base font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-primary",
                    isActive(item.href)
                      ? "bg-vtn-secondary text-vtn-ink"
                      : "text-vtn-ink hover:bg-vtn-bg",
                  )}
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
    </>
  )
}
