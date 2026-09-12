import type { Metadata } from "next"
import { Roboto } from "next/font/google"

import "./globals.css"
import { ConsultModalProvider } from "@/components/site/consult-modal"
import { ChatModalProvider } from "@/components/site/chat-modal"

// Font theo Dev Handoff v1.0: Roboto — Black (900) cho heading, Regular (400) cho body.
const roboto = Roboto({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "700", "900"],
  display: "swap",
  variable: "--font-roboto",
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
      <body className={`${roboto.className} ${roboto.variable}`}>
        <ConsultModalProvider>
          <ChatModalProvider>{children}</ChatModalProvider>
        </ConsultModalProvider>
      </body>
    </html>
  )
}
