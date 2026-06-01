"use client"

import { useEffect } from "react"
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
  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-visible"))
      return
    }

    const elements = Array.from(document.querySelectorAll("[data-reveal]"))
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add("is-visible")
          observer.unobserve(entry.target)
        })
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.12 },
    )

    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <a href="#main-content" className="skip-link">
        Bỏ qua điều hướng
      </a>
      <main className={mainClassName} id="main-content">
        <section className={cn("site-shell-header", headerClassName)}>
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
