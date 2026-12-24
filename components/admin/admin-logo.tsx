import Image from "next/image"

import { cn } from "@/lib/utils"

/** Logo VTN; theme "Ban đêm" dùng bản sáng màu (chữ và hình tối không thấy được trên nền tối). */
export function AdminLogo({ width = 142, className }: { width?: number; className?: string }) {
  const height = Math.round((width * 22) / 120)
  const props = { width, height, loading: "eager", unoptimized: true } as const
  return (
    <span className={cn("block", className)}>
      <Image {...props} alt="Việt Tinh Nguyên" src="/navigation/logo-nav.svg" className="ad-logo-light" />
      <Image {...props} alt="Việt Tinh Nguyên" src="/navigation/logo-nav-dark.svg" className="ad-logo-dark" />
    </span>
  )
}
