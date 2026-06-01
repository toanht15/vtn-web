"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X } from "lucide-react"

import { navItems } from "@/lib/site-data"
import { cn } from "@/lib/utils"
import { LogoMark } from "@/components/site/icons"

export type SiteHeaderProps = {
  logoVariant?: "mark" | "grid"
  lightLogo?: boolean
}

export function SiteHeader({
  logoVariant = "mark",
  lightLogo = false,
}: SiteHeaderProps) {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenuOpen(false) }
    document.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [menuOpen])

  return (
    <>
      <header className={cn("site-header", lightLogo && "site-header-light text-white")}>
        <Link className="logo-link" href="/">
          <LogoMark compact={logoVariant === "grid"} />
          <span>
            <span className={cn("block text-sm font-black", lightLogo ? "text-white" : "text-slate-950")}>
              Việt Tinh Nguyên
            </span>
            {logoVariant === "mark" ? (
              <span className={cn("block text-[10px] font-bold", lightLogo ? "text-white/70" : "text-vtn-purple")}>Giáo dục &amp; Đào tạo</span>
            ) : null}
          </span>
        </Link>

        {/* Desktop nav — hidden below 860px */}
        <nav className="site-nav max-[860px]:hidden" aria-label="Điều hướng chính">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                (pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href))) &&
                  (lightLogo ? "active-light" : "active"),
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Hamburger button — shown below 860px */}
        <button
          className="hamburger-btn"
          onClick={() => setMenuOpen(true)}
          aria-label="Mở menu điều hướng"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {/* Mobile menu overlay */}
      {menuOpen && (
        <div
          id="mobile-menu"
          className="fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Menu điều hướng"
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer */}
          <div className="mobile-drawer relative ml-auto flex h-full w-80 max-w-[86vw] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <Link className="logo-link" href="/" onClick={() => setMenuOpen(false)}>
                <LogoMark compact />
                <span className="text-sm font-black text-slate-950">Việt Tinh Nguyên</span>
              </Link>
              <button
                className="grid h-9 w-9 place-items-center rounded-full text-vtn-dark hover:bg-vtn-lavender"
                onClick={() => setMenuOpen(false)}
                aria-label="Đóng menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex flex-col gap-1 p-4" aria-label="Điều hướng chính">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-lg px-4 py-3 text-sm font-bold transition hover:bg-slate-100",
                    (pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href)))
                      ? "bg-lime-100 text-vtn-purple"
                      : "text-slate-700",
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
