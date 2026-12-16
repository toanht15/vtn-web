import { ClassJournalPage } from "@/components/site/class-journal-page"
import { getClassJournalPageContent } from "@/lib/content"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "Lớp học thực tế",
  path: "/lop-hoc-thuc-te",
  description:
    "Nhật ký các lớp học của Việt Tinh Nguyên: hình ảnh buổi học, lễ khai giảng, bế giảng, trao chứng chỉ và cảm nhận của học viên.",
})

export default async function Page() {
  return <ClassJournalPage {...await getClassJournalPageContent()} />
}
