"use client"

import type { ReactNode } from "react"

import { Container } from "@/components/site/container"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader, type SiteHeaderProps } from "@/components/site/site-header"
import { cn } from "@/lib/utils"

export type HeroConfig = {
  eyebrow?: string
  title: ReactNode
  subtitle?: ReactNode
  actions?: ReactNode
  align?: "center" | "left"
}

type SitePageShellProps = {
  children: ReactNode
  /** Standardized hero band — preferred for inner pages. */
  hero?: HeroConfig
  /** Escape hatch for fully custom heroes (e.g. the homepage). */
  headerBackground?: ReactNode
  headerContent?: ReactNode
  headerClassName?: string
  headerInnerClassName?: string
  headerProps?: SiteHeaderProps
  mainClassName?: string
}

/** Soft decorative shapes shared by the standard hero band. */
function HeroDecor() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute -top-32 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-vtn-blue/10 blur-3xl" />
      <div className="absolute -right-16 top-10 h-44 w-44 rounded-full bg-vtn-lime/40 blur-2xl" />
      <div className="absolute -left-10 bottom-0 h-40 w-40 rounded-3xl bg-vtn-blue/10 blur-2xl" />
    </div>
  )
}

export function SitePageShell({
  children,
  hero,
  headerBackground,
  headerContent,
  headerClassName,
  headerInnerClassName,
  headerProps,
  mainClassName,
}: SitePageShellProps) {
  const useStandardHero = Boolean(hero)
  const alignLeft = hero?.align === "left"

  return (
    <>
      <a href="#main-content" className="skip-link">
        Bỏ qua điều hướng
      </a>
      <main className={mainClassName} id="main-content">
        <section
          className={cn(
            useStandardHero && "relative overflow-hidden bg-vtn-tint",
            headerClassName,
          )}
        >
          {useStandardHero ? <HeroDecor /> : headerBackground}
          <div className={cn("relative z-10", headerInnerClassName)}>
            <SiteHeader {...(headerProps ?? { logoVariant: "grid" })} />
            {useStandardHero ? (
              <Container
                className={cn(
                  "pb-16 pt-8 sm:pb-20 sm:pt-12",
                  alignLeft ? "max-w-3xl" : "mx-auto max-w-3xl text-center",
                )}
              >
                {hero?.eyebrow ? <span className="eyebrow">{hero.eyebrow}</span> : null}
                <h1
                  className={cn(
                    "font-extrabold tracking-tight text-vtn-ink",
                    "text-[clamp(30px,5vw,48px)] leading-[1.1]",
                    hero?.eyebrow && "mt-3",
                  )}
                >
                  {hero?.title}
                </h1>
                {hero?.subtitle ? (
                  <p
                    className={cn(
                      "mt-4 text-[15px] leading-7 text-vtn-muted",
                      alignLeft ? "max-w-xl" : "mx-auto max-w-2xl",
                    )}
                  >
                    {hero.subtitle}
                  </p>
                ) : null}
                {hero?.actions ? (
                  <div
                    className={cn(
                      "mt-7 flex flex-wrap items-center gap-3",
                      alignLeft ? "" : "justify-center",
                    )}
                  >
                    {hero.actions}
                  </div>
                ) : null}
              </Container>
            ) : (
              headerContent
            )}
          </div>
        </section>
        {children}
        <SiteFooter />
      </main>
    </>
  )
}
