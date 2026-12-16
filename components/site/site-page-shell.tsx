"use client"

import type { ReactNode } from "react"

import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { SharedHero } from "@/components/site/shared-hero"
import { cn } from "@/lib/utils"

type SitePageShellProps = {
  children: ReactNode
  headerBackground?: ReactNode
  headerContent?: ReactNode
  headerClassName?: string
  headerInnerClassName?: string
  heroScrollTargetId?: string
  heroVariant?: "home" | "page" | "article"
  mainClassName?: string
  showHeroScrollCue?: boolean
  /** Trang chủ hay trang con — khoảng cách khối trên điện thoại khác nhau (70 / 48px). */
  page?: "home" | "sub"
}

export function SitePageShell({
  children,
  headerBackground,
  headerContent,
  headerClassName,
  headerInnerClassName,
  heroScrollTargetId,
  heroVariant = "page",
  mainClassName,
  showHeroScrollCue = false,
  page = "sub",
}: SitePageShellProps) {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Bỏ qua điều hướng
      </a>
      {/* Navigation là thanh riêng trên nền sáng (140px), không còn đè lên hero. */}
      <SiteHeader />
      <main className={mainClassName} id="main-content" data-page={page}>
        {headerContent ? (
          <SharedHero
            className={headerClassName}
            contentClassName={headerInnerClassName}
            scrollTargetId={heroScrollTargetId}
            showScrollCue={showHeroScrollCue}
            variant={heroVariant}
          >
            {headerBackground}
            {headerContent}
          </SharedHero>
        ) : (
          <section className={headerClassName}>
            {headerBackground}
            <div className={cn("relative z-10", headerInnerClassName)}>{null}</div>
          </section>
        )}
        {children}
      </main>
      {/* Chân trang nằm NGOÀI <main> để <footer> là landmark contentinfo (trình đọc màn hình nhảy tới được). */}
      <SiteFooter />
    </>
  )
}
