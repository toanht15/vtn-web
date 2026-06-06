"use client"

import type { ReactNode } from "react"

import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader, type SiteHeaderProps } from "@/components/site/site-header"
import { SharedHero } from "@/components/site/shared-hero"
import { cn } from "@/lib/utils"

type SitePageShellProps = {
  children: ReactNode
  headerBackground?: ReactNode
  headerContent?: ReactNode
  headerClassName?: string
  headerInnerClassName?: string
  headerProps?: SiteHeaderProps
  heroScrollTargetId?: string
  heroVariant?: "home" | "page" | "article"
  mainClassName?: string
  showHeroScrollCue?: boolean
}

export function SitePageShell({
  children,
  headerBackground,
  headerContent,
  headerClassName,
  headerInnerClassName,
  headerProps,
  heroScrollTargetId,
  heroVariant = "page",
  mainClassName,
  showHeroScrollCue = false,
}: SitePageShellProps) {
  const shellHeaderProps: SiteHeaderProps = headerContent
    ? { ...headerProps, lightLogo: headerProps?.lightLogo ?? true, variant: headerProps?.variant ?? "hero" }
    : { ...headerProps }

  return (
    <>
      <a href="#main-content" className="skip-link">
        Bỏ qua điều hướng
      </a>
      <main className={mainClassName} id="main-content">
        {headerContent ? (
          <SharedHero
            className={headerClassName}
            contentClassName={headerInnerClassName}
            scrollTargetId={heroScrollTargetId}
            showScrollCue={showHeroScrollCue}
            variant={heroVariant}
          >
            {headerBackground}
            <SiteHeader {...shellHeaderProps} />
            {headerContent}
          </SharedHero>
        ) : (
          <section className={headerClassName}>
            {headerBackground}
            <div className={cn("relative z-10", headerInnerClassName)}>
              <SiteHeader {...shellHeaderProps} />
            </div>
          </section>
        )}
        {children}
        <SiteFooter />
      </main>
    </>
  )
}
