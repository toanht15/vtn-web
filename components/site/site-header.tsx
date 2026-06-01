"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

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
      <header className={cn("site-header", lightLogo && "site-header-light")}>
        <Link className="logo-link" href="/">
          <LogoMark compact={logoVariant === "grid"} />
          <span>
            <span className={cn("block text-sm font-black", !lightLogo && "text-[#1a1a1a]")}>
              Việt Tinh Nguyên
            </span>
            {logoVariant === "mark" ? (
              <span className="block text-[10px] font-bold text-vtn-blue">Giáo dục &amp; Đào tạo</span>
            ) : null}
          </span>
        </Link>

        {/* Desktop nav — hidden below 860px */}
        <nav className="site-nav max-[860px]:hidden" aria-label="Điều hướng chính">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(pathname === item.href && (lightLogo ? "active-light" : "active"))}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Hamburger button — shown below 860px */}
        <button
          className={cn("hamburger-btn", menuOpen && "is-open")}
          onClick={() => setMenuOpen((value) => !value)}
          aria-label="Mở menu điều hướng"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
        >
          <span className="hamburger-line" />
          <span className="hamburger-line" />
        </button>
      </header>

      {/* Mobile menu overlay */}
      {menuOpen && (
        <div
          id="mobile-menu"
          className="mobile-menu-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Menu điều hướng"
          onClick={() => setMenuOpen(false)}
        >
          <div className="mobile-menu-card is-open" onClick={(event) => event.stopPropagation()}>
            <nav aria-label="Điều hướng chính">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(pathname === item.href && "active")}
                  onClick={() => setMenuOpen(false)}
                >
                  <span>{item.label}</span>
                  <span aria-hidden="true">↗</span>
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
    </>
  )
}
