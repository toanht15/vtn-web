"use client"

import type { ReactNode } from "react"

import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader, type SiteHeaderProps } from "@/components/site/site-header"
import { cn } from "@/lib/utils"

type SitePageShellProps = {
  children: ReactNode
  headerBackground?: ReactNode
  headerContent?: ReactNode
  headerClassName?: string
  headerInnerClassName?: string
  headerProps?: SiteHeaderProps
  mainClassName?: string
}

export function SitePageShell({
  children,
  headerBackground,
  headerContent,
  headerClassName,
  headerInnerClassName,
  headerProps,
  mainClassName,
}: SitePageShellProps) {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Bỏ qua điều hướng
      </a>
      <main className={mainClassName} id="main-content">
        <section className={headerClassName}>
          {headerBackground}
          <div className={cn("relative z-10", headerInnerClassName)}>
            <SiteHeader {...headerProps} />
            {headerContent}
          </div>
        </section>
        {children}
        <SiteFooter />
      </main>
    </>
  )
}
