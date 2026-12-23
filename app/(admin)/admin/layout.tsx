import type { Metadata } from "next"

import { SITE_NAME } from "@/lib/seo"

// Trang quản trị (#155, plan §5 + §7): layout riêng, không dùng header/footer/context của site.
// noindex ở cả thẻ meta (đây) lẫn header X-Robots-Tag (proxy.ts); không có trong sitemap.
export const metadata: Metadata = {
  title: {
    default: "Trang quản trị",
    template: `%s · Trang quản trị ${SITE_NAME}`,
  },
  robots: { index: false, follow: false },
}

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // `data-admin` bật màu của Trang quản trị cho cả trang (app/admin-theme.css).
  return (
    <div data-admin className="min-h-dvh">
      {children}
    </div>
  )
}
