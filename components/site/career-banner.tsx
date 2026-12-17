"use client"

import { useLayoutEffect, useRef, type CSSProperties } from "react"
import Link from "next/link"

import { imageSrc, pictureSources } from "@/lib/media"
import { CAREER_BLOB_PATH, CAREER_DOME_PATH, textScale, type CareerBanner as CareerBannerData } from "@/lib/career-banner"

// HOME-07 · Banner nghề nghiệp — tràn hết bề ngang, tỉ lệ 5:1 (điện thoại 1:1).
// Chế độ "Hình + chữ": chữ co giãn theo bề ngang banner (container query units) và tự thu nhỏ
// (--fit) khi chữ dài/cỡ lớn để không chạm mép mảng xanh.

export function CareerBanner({ banner }: { banner: CareerBannerData }) {
  const textRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const box = textRef.current
    if (!box) return
    const fit = () => {
      box.style.setProperty("--fit", "1")
      const scale = Math.min(1, box.clientWidth / box.scrollWidth, box.clientHeight / box.scrollHeight)
      box.style.setProperty("--fit", String(Math.max(0.5, scale * 0.98)))
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(box)
    return () => observer.disconnect()
  }, [banner])

  const alt = banner.mode === "image" ? banner.alt : ""
  const style =
    banner.mode === "text"
      ? ({ "--tag-k": textScale(banner.labelScale), "--title-k": textScale(banner.titleScale) } as CSSProperties)
      : undefined

  return (
    <Link href={banner.href} className="career" data-mode={banner.mode} style={style} aria-label={banner.mode === "text" ? `${banner.label} ${banner.title.replace(/\n/g, " ")}` : undefined}>
      <picture className="career-media">
        {pictureSources(banner.mobileImage, { media: "(max-width: 767px)" }).map((source) => (
          <source key={`m-${source.type ?? "img"}`} {...source} width={1080} height={1080} />
        ))}
        {pictureSources(banner.image).map((source) => (
          <source key={source.type} {...source} width={1920} height={384} />
        ))}
        <img src={imageSrc(banner.image)} alt={alt} width={1920} height={384} loading="lazy" />
      </picture>
      {banner.mode === "text" ? (
        <>
          <svg className="career-shape career-blob" viewBox="0 0 1920 384" preserveAspectRatio="none" aria-hidden="true">
            <path d={CAREER_BLOB_PATH} />
          </svg>
          <svg className="career-shape career-dome" viewBox="0 0 1200 1200" preserveAspectRatio="none" aria-hidden="true">
            <path d={CAREER_DOME_PATH} />
          </svg>
          <div ref={textRef} className="career-text" aria-hidden="true">
            <span className="career-tag">{banner.label}</span>
            <span className="career-title">
              {banner.title.split("\n").slice(0, 2).map((line, index) => (
                <span key={index} className="block">
                  {line}
                </span>
              ))}
            </span>
          </div>
        </>
      ) : null}
    </Link>
  )
}
