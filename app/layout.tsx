import type { Metadata } from "next"
import { Be_Vietnam_Pro, Outfit } from "next/font/google"

import "./globals.css"
import { ConsultModalProvider } from "@/components/site/consult-modal"
import { ChatModalProvider } from "@/components/site/chat-modal"

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
  variable: "--font-be-vietnam-pro",
})

const outfit = Outfit({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
  variable: "--font-outfit",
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
    <html lang="vi">
      <body className={`${beVietnamPro.className} ${beVietnamPro.variable} ${outfit.variable}`}>
        <ConsultModalProvider>
          <ChatModalProvider>{children}</ChatModalProvider>
        </ConsultModalProvider>
      </body>
    </html>
  )
}
