import type { Metadata } from "next"
import localFont from "next/font/local"

import "./globals.css"
import { siteUrl } from "@/lib/site-config"
import { DEFAULT_OG_IMAGE, SITE_DESCRIPTION, SITE_NAME } from "@/lib/seo"

// Font theo Dev Handoff v1.0: Roboto — Black (900) cho heading, Bold (700) cho tiêu đề dài, Regular (400) cho body.
// File nằm trong repo (app/fonts/README.md: nguồn, giấy phép OFL) để build không phải tải từ Google Fonts.
// Một file variable (subset latin + latin-ext + vietnamese) khai báo ở đúng 4 weight như trước đây với
// next/font/google: 600 vẫn hiển thị như 700, 800 như 900 — giao diện không đổi.
// (next/font chỉ nhận literal nên không gom bằng .map được.)
const roboto = localFont({
  src: [
    { path: "./fonts/Roboto-latin-vietnamese.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Roboto-latin-vietnamese.woff2", weight: "500", style: "normal" },
    { path: "./fonts/Roboto-latin-vietnamese.woff2", weight: "700", style: "normal" },
    { path: "./fonts/Roboto-latin-vietnamese.woff2", weight: "900", style: "normal" },
  ],
  display: "swap",
  variable: "--font-roboto",
})

// Render theo từng request (#128): nội dung đọc từ Postgres, mà lúc `next build` (Docker builder, CI) không
// có DB. Site (app/(site)/layout.tsx) đọc DB ở mọi trang, Trang quản trị đọc phiên đăng nhập — nên mọi
// trang đều động; dữ liệu site vẫn được cache theo tag trong Data Cache (lib/content.ts) nên phần lớn
// request không chạm DB. Lý do và hướng đi tiếp: docs/adr/0012-site-renders-per-request-with-tagged-data-cache.md.
export const dynamic = "force-dynamic"

// Layout gốc dùng chung cho site (app/(site)) và Trang quản trị (app/(admin)): chỉ có <html>, font, CSS.
// Context và dữ liệu của site nằm ở app/(site)/layout.tsx.
// Từng trang khai báo metadata riêng qua pageMetadata() (lib/seo.ts); đây là giá trị nền.
// Favicon: app/icon.svg (file convention của Next) · ảnh chia sẻ mặc định: DEFAULT_OG_IMAGE.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${SITE_NAME} – Đào tạo chứng chỉ nghiệp vụ`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "vi_VN",
    title: `${SITE_NAME} – Đào tạo chứng chỉ nghiệp vụ`,
    description: SITE_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="vi">
      <body className={`${roboto.className} ${roboto.variable}`}>{children}</body>
    </html>
  )
}
