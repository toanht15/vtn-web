import type { Metadata } from "next"

import { ContactClient } from "@/app/lien-he/contact-client"
import { faqs } from "@/lib/site-data"

export const metadata: Metadata = {
  title: "Liên hệ",
  description:
    "Thông tin liên hệ, hotline, địa chỉ văn phòng tuyển sinh và câu hỏi thường gặp của Việt Tinh Nguyên.",
  openGraph: {
    title: "Liên hệ | Việt Tinh Nguyên",
    description: "Liên hệ phòng đào tạo Việt Tinh Nguyên để được tư vấn khóa học và hồ sơ chứng chỉ.",
    url: "/lien-he",
    images: ["/images/generated/about-gallery-support.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Liên hệ | Việt Tinh Nguyên",
    description: "Hotline, địa chỉ và câu hỏi thường gặp.",
    images: ["/images/generated/about-gallery-support.webp"],
  },
}

export default function ContactPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <ContactClient />
    </>
  )
}
