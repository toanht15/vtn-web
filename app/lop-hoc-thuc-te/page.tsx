import { ClassJournalPage } from "@/components/site/class-journal-page"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "Lớp học thực tế",
  path: "/lop-hoc-thuc-te",
  description:
    "Nhật ký các lớp học của Việt Tinh Nguyên: hình ảnh buổi học, lễ khai giảng, bế giảng, trao chứng chỉ và cảm nhận của học viên.",
})

export default function Page() {
  return <ClassJournalPage />
}
