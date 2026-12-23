import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { JournalCard } from "@/components/site/class-journal-feed"
import { journalEventSchema } from "@/lib/class-journal"
import { classJournal } from "@/lib/site-data"

// Nội dung Nhật ký soạn bằng Markdown: thẻ Bảng tin và JSON-LD chỉ hiện chữ, không lộ ký hiệu.
const entry = { ...classJournal[0], body: "## Buổi đầu\n\nLớp **khai giảng**, xem [trang khoá](/khoa-hoc).\n\nĐoạn hai." }

describe("đoạn trích của Nhật ký lớp học", () => {
  it("thẻ Bảng tin", () => {
    const html = renderToStaticMarkup(createElement(JournalCard, { entry, courseTitles: {} }))
    expect(html).toContain('<p class="journal-card-excerpt">Lớp khai giảng, xem trang khoá.</p>')
  })

  it("description của JSON-LD; bài chỉ có ảnh thì dùng tiêu đề", () => {
    const context = { courseTitle: "", siteUrl: "https://x.vn" }
    expect(journalEventSchema(entry, context).description).toBe("Lớp khai giảng, xem trang khoá.")
    expect(journalEventSchema({ ...entry, body: "![a](/a.jpg)" }, context).description).toBe(entry.title)
  })
})
