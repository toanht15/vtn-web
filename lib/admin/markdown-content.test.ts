import { describe, expect, it } from "vitest"

import { docToMarkdown, markdownMeaning, markdownToDoc } from "@/lib/admin-kit/markdown/convert"
import { blogPosts, classJournal, courses, privacyPolicy, termsOfUse } from "@/lib/site-data"

// #164: trình soạn Markdown (Tiptap) phải giữ nguyên nghĩa của toàn bộ nội dung hiện có — mở ra rồi lưu lại
// không được làm mất định dạng. Khoá học: Giảng viên / Thông tin / Chương trình; Bài viết (#166), Nhật ký lớp
// học, trang Pháp lý (#169) cũng dùng trình soạn này.

const fields = [
  ...courses.flatMap((c) => [
    [`khoá ${c.slug} · instructors`, c.instructors],
    [`khoá ${c.slug} · info`, c.info],
    [`khoá ${c.slug} · syllabus`, c.syllabus],
  ]),
  ...blogPosts.map((p) => [`bài ${p.slug}`, p.body]),
  ...classJournal.map((e) => [`nhật ký ${e.slug}`, e.body]),
  [`pháp lý ${privacyPolicy.slug}`, privacyPolicy.body],
  [`pháp lý ${termsOfUse.slug}`, termsOfUse.body],
] as [string, string][]

describe("Markdown → trình soạn → Markdown, nội dung hiện có", () => {
  it.each(fields)("%s", (_name, markdown) => {
    const parsed = markdownToDoc(markdown)
    expect(parsed).toMatchObject({ ok: true })
    if (!parsed.ok) return
    const output = docToMarkdown(parsed.doc)
    expect(markdownMeaning(output)).toEqual(markdownMeaning(markdown))
  })
})
