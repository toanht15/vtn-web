import type { Metadata } from "next"
import { Be_Vietnam_Pro } from "next/font/google"

import "./globals.css"
import { ConsultModalProvider } from "@/components/site/consult-modal"
import { ChatModalProvider } from "@/components/site/chat-modal"

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
})

export const metadata: Metadata = {
  title: {
    default: "Việt Tinh Nguyên",
    template: "%s | Việt Tinh Nguyên",
  },
  description:
    "Khóa học chứng chỉ và bồi dưỡng nghiệp vụ từ các trường đại học uy tín.",
  openGraph: {
    title: "Việt Tinh Nguyên – Đào tạo chứng chỉ nghiệp vụ",
    description: "Khóa học chứng chỉ và bồi dưỡng nghiệp vụ từ các trường đại học uy tín.",
    type: "website",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="vi" data-scroll-behavior="smooth">
      <body className={beVietnamPro.className}>
        <ConsultModalProvider>
          <ChatModalProvider>{children}</ChatModalProvider>
        </ConsultModalProvider>
      </body>
    </html>
  )
}
