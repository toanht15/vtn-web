"use client"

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

  return (
    <header className={cn("site-header", lightLogo && "site-header-light text-white")}>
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
      <nav className="site-nav" aria-label="Điều hướng chính">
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
