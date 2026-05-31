"use client"

import { useState } from "react"
import { Menu, Phone, X } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { ConsultButton } from "@/components/site/consult-button"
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

  return (
    <header className={cn("site-header", lightLogo && "site-header-light text-white")}>
      <div className="site-header-row">
        <Link className="logo-link" href="/">
          <LogoMark compact={logoVariant === "grid"} />
          <span>
            <span className={cn("block text-sm font-black", !lightLogo && "text-[#1a1a1a]")}>
              Việt Tinh Nguyên
            </span>
            {logoVariant === "mark" ? (
              <span className="block text-[10px] font-bold text-vtn-purple">Giáo dục &amp; Đào tạo</span>
            ) : null}
          </span>
        </Link>
        <div className="site-header-actions">
          <ConsultButton className="site-header-cta h-10 w-10 p-0 sm:h-auto sm:w-auto sm:px-4 sm:py-2">
            <span className="hidden sm:inline">Nhận tư vấn</span>
            <span className="sr-only sm:hidden">Nhận tư vấn</span>
            <Phone className="h-4 w-4 sm:hidden" aria-hidden="true" />
          </ConsultButton>
          <button
            type="button"
            className="site-menu-toggle"
            aria-controls="site-mobile-nav"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
            onClick={() => setMenuOpen((value) => !value)}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      <nav className="site-nav site-nav-desktop" aria-label="Điều hướng chính">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(pathname === item.href && (lightLogo ? "active-light" : "active"))}
            onClick={() => setMenuOpen(false)}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <nav
        id="site-mobile-nav"
        className={cn("site-mobile-nav", menuOpen && "open")}
        aria-label="Điều hướng chính trên mobile"
      >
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
    </header>
  )
}
