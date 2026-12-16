"use client"

import type { ReactNode } from "react"
import Image from "next/image"
import { ChevronDown } from "lucide-react"

import { cn } from "@/lib/utils"

type SharedHeroProps = {
  children: ReactNode
  className?: string
  contentClassName?: string
  scrollTargetId?: string
  showScrollCue?: boolean
  variant?: "home" | "page" | "article"
}

export function SharedHero({
  children,
  className,
  contentClassName,
  scrollTargetId,
  showScrollCue = false,
  variant = "page",
}: SharedHeroProps) {
  function scrollToTarget() {
    if (!scrollTargetId) return
    document.getElementById(scrollTargetId)?.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <section
      className={cn(
        "shared-hero",
        variant === "home" && "shared-hero-home",
        variant === "article" && "shared-hero-article",
        className,
      )}
    >
      <div className="shared-hero-bg">
        <Image
          src="/images/hero-education.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="shared-hero-image"
        />
        <div className="shared-hero-overlay" />
        <div className="shared-hero-lime" />
      </div>
      <div className={cn("shared-hero-inner", contentClassName)}>{children}</div>
      {showScrollCue ? (
        <button
          className="has-tooltip shared-hero-cue"
          onClick={scrollToTarget}
          aria-label="Cuộn tới nội dung tiếp theo"
          title="Cuộn tới nội dung tiếp theo"
          data-tooltip="Cuộn xuống"
        >
          <ChevronDown className="h-4 w-4" />
        </button>
      ) : null}
    </section>
  )
}
