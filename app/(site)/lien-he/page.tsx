import { ContactPage } from "@/components/site/contact-page"
import { getContactPageContent, getSiteSettings } from "@/lib/content"
import { pageMetadata } from "@/lib/seo"

// Hotline trong mô tả lấy từ Cài đặt site (#169), như footer.
export async function generateMetadata() {
  const { companyInfo } = await getSiteSettings()
  return pageMetadata({
    title: "Liên hệ",
    path: "/lien-he",
    description: `Hotline Phòng Đào tạo ${companyInfo.hotline}, địa chỉ trụ sở, nơi nhận hồ sơ và câu hỏi thường gặp về học phí, chứng chỉ.`,
  })
}

export default async function Page() {
  return <ContactPage {...await getContactPageContent()} />
}
