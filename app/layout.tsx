import type { Metadata } from "next"
import { Roboto } from "next/font/google"

import "./globals.css"
import { ConsultModalProvider } from "@/components/site/consult-modal"
import { ChatModalProvider } from "@/components/site/chat-modal"
import { SearchIndexProvider } from "@/components/site/search-index"
import { SiteSettingsProvider } from "@/components/site/site-settings"
import { getSiteSettings } from "@/lib/content"
import { getSearchIndex } from "@/lib/search-index"
import { siteUrl } from "@/lib/site-data"
import { DEFAULT_OG_IMAGE, SITE_DESCRIPTION, SITE_NAME } from "@/lib/seo"

// Font theo Dev Handoff v1.0: Roboto — Black (900) cho heading, Regular (400) cho body.
const roboto = Roboto({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "700", "900"],
  display: "swap",
  variable: "--font-roboto",
})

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

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="vi">
      <body className={`${roboto.className} ${roboto.variable}`}>
        {/* Component client không import dữ liệu nội dung: server đọc rồi truyền xuống (#124, #125).
            Cấu hình chung (header, footer) và chỉ mục rút gọn của Ô tìm kiếm/Trợ lý đi qua context. */}
        <SiteSettingsProvider settings={await getSiteSettings()}>
          <SearchIndexProvider index={getSearchIndex()}>
            <ConsultModalProvider>
              <ChatModalProvider>{children}</ChatModalProvider>
            </ConsultModalProvider>
          </SearchIndexProvider>
        </SiteSettingsProvider>
      </body>
    </html>
  )
}
