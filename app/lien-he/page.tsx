import { ContactPage } from "@/components/site/contact-page"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "Liên hệ",
  path: "/lien-he",
  description:
    "Hotline Phòng Đào tạo 0382.602.840, địa chỉ trụ sở, nơi nhận hồ sơ và câu hỏi thường gặp về học phí, chứng chỉ.",
})

export default function Page() {
  return <ContactPage />
}
