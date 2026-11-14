import type { Metadata } from "next"

import { AboutPage } from "@/components/site/about-page"

export const metadata: Metadata = {
  title: "Giới thiệu",
  description: "Việt Tinh Nguyên là bạn đồng hành phát triển công việc của bạn.",
}

export default function Page() {
  return <AboutPage />
}
