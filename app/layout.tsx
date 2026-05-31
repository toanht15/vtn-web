import type { Metadata } from "next"
import { Inter } from "next/font/google"

import "./globals.css"
import { ConsultModalProvider } from "@/components/site/consult-modal"
import { ChatModalProvider } from "@/components/site/chat-modal"

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-inter",
})

export const metadata: Metadata = {
  metadataBase: new URL("https://www.viettinhnguyen.vn"),
  title: {
    default: "Việt Tinh Nguyên",
    template: "%s | Việt Tinh Nguyên",
  },
  description:
    "Khóa học chứng chỉ và bồi dưỡng nghiệp vụ từ các trường đại học uy tín.",
  openGraph: {
    siteName: "Việt Tinh Nguyên",
    locale: "vi_VN",
    type: "website",
    images: ["/images/generated/course-hero.webp"],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/images/generated/course-hero.webp"],
  },
  icons: {
    icon: "/icon.svg",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: "Việt Tinh Nguyên",
    url: "https://www.viettinhnguyen.vn/",
    telephone: "038.260.2840",
    email: "hotro247@vietinhnguyen.com",
    address: {
      "@type": "PostalAddress",
      streetAddress: "154/30 Phạm Văn Hai, Phường Tân Sơn Hòa",
      addressLocality: "TP. Hồ Chí Minh",
      addressCountry: "VN",
    },
    sameAs: ["https://www.facebook.com/tinhnguyen.com.vn/"],
  }

  return (
    <html lang="vi">
      <body className={inter.className}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <ConsultModalProvider>
          <ChatModalProvider>{children}</ChatModalProvider>
        </ConsultModalProvider>
      </body>
    </html>
  )
}
