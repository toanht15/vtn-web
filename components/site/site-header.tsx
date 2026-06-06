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
  variant?: "default" | "hero"
}

export function SiteHeader({
  logoVariant = "mark",
  lightLogo = false,
  variant = "default",
}: SiteHeaderProps) {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const isHero = variant === "hero"
  const isLight = lightLogo || isHero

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
      <header className={cn("site-header", isHero && "site-header-hero", isLight && "site-header-light text-white")}>
        <Link className="logo-link rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" href="/">
          <LogoMark compact={logoVariant === "grid"} />
          <span>
            <span className={cn("block text-sm font-extrabold", !isLight && "text-vtn-dark")}>
              Việt Tinh Nguyên
            </span>
            {logoVariant === "mark" ? (
              <span className={cn("block text-[10px] font-semibold", isLight ? "text-white/70" : "text-vtn-purple")}>Giáo dục &amp; Đào tạo</span>
            ) : null}
          </span>
        </Link>

        {/* Desktop nav — hidden below 860px */}
        <nav className="site-nav max-[860px]:hidden" aria-label="Điều hướng chính">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(pathname === item.href && (isLight ? "active-light" : "active"))}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Hamburger button — shown below 860px */}
        <button
          className="has-tooltip hamburger-btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          onClick={() => setMenuOpen(true)}
          aria-label="Mở menu điều hướng"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          title="Mở menu điều hướng"
          data-tooltip="Mở menu"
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
          <div className="mobile-drawer relative ml-auto flex h-full w-72 flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <Link className="logo-link rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" href="/" onClick={() => setMenuOpen(false)}>
                <LogoMark compact />
                <span className="text-sm font-extrabold text-vtn-dark">Việt Tinh Nguyên</span>
              </Link>
              <button
                className="has-tooltip grid h-10 w-10 place-items-center rounded-full text-vtn-dark transition hover:bg-vtn-lavender hover:text-vtn-purple focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                  className={cn(
                    "rounded-xl px-4 py-3 text-sm font-semibold transition hover:bg-vtn-lavender focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    pathname === item.href
                      ? "bg-vtn-lavender text-vtn-purple shadow-sm"
                      : "text-vtn-dark",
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
