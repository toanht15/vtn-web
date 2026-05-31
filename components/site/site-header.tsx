"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X } from "lucide-react"
import { useState } from "react"

import { navItems } from "@/lib/site-data"
import { cn } from "@/lib/utils"
import { LogoMark } from "@/components/site/icons"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"

export type SiteHeaderProps = {
  logoVariant?: "mark" | "grid"
  lightLogo?: boolean
}

export function SiteHeader({
  logoVariant = "mark",
  lightLogo = false,
}: SiteHeaderProps) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  return (
    <header className={cn("site-header", lightLogo && "site-header-light text-white")}>
      <Link className="logo-link" href="/" onClick={() => setOpen(false)}>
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

      <nav className="site-nav hidden md:flex" aria-label="Điều hướng chính">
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

      <button
        className={cn(
          "ml-auto grid h-9 w-9 place-items-center rounded-full transition hover:bg-black/10 md:hidden",
          lightLogo && "hover:bg-white/10",
        )}
        onClick={() => setOpen(true)}
        aria-label="Mở menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-[280px] bg-vtn-blue p-0 text-white">
          <SheetTitle className="sr-only">Menu điều hướng</SheetTitle>
          <div className="flex items-center justify-between px-6 py-5">
            <Link className="logo-link" href="/" onClick={() => setOpen(false)}>
              <LogoMark compact />
              <span className="text-sm font-black text-white">Việt Tinh Nguyên</span>
            </Link>
            <button
              className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/10"
              onClick={() => setOpen(false)}
              aria-label="Đóng menu"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="mt-2 flex flex-col" aria-label="Menu mobile">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "border-t border-white/10 px-6 py-4 text-sm font-bold text-white/80 transition hover:bg-white/10 hover:text-white",
                  pathname === item.href && "bg-white/10 text-white",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mx-6 mt-8 rounded-2xl bg-white/10 p-4 text-xs leading-6 text-white/75">
            <p className="font-black text-white">Hotline tư vấn</p>
            <p>038.260.2840 (Phòng Đào tạo)</p>
            <p className="mt-1">hotro247@vietinhnguyen.com</p>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  )
}
