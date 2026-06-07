import type { Metadata } from "next"

import { AboutExperience } from "@/components/site/about-experience"

export const metadata: Metadata = {
  title: "Giới thiệu",
  description: "Giới thiệu về Việt Tinh Nguyên và cộng đồng học tập.",
}

export default function AboutPage() {
  return <AboutExperience />
}
