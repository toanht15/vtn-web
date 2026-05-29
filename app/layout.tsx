import type { Metadata } from "next"
import { Inter } from "next/font/google"

import "./globals.css"

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-inter",
})

export const metadata: Metadata = {
  title: {
    default: "Việt Tinh Nguyên",
    template: "%s | Việt Tinh Nguyên",
  },
  description:
    "Khóa học chứng chỉ và bồi dưỡng nghiệp vụ từ các trường đại học uy tín.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="vi">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
