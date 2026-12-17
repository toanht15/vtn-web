import { describe, expect, it } from "vitest"

import { docToMarkdown, type EditorDoc, markdownMeaning, markdownToDoc } from "./convert"

const roundTrip = (markdown: string) => {
  const parsed = markdownToDoc(markdown)
  if (!parsed.ok) throw new Error(`unsupported: ${parsed.unsupported.join(", ")}`)
  return docToMarkdown(parsed.doc)
}

describe("markdownToDoc / docToMarkdown", () => {
  it.each([
    ["đoạn và chữ đậm", "**Học phí:** 2.500.000đ\n\nHọc trực tuyến."],
    ["nghiêng, đậm lồng nhau", "Một *chữ **rất** nghiêng* ở đây."],
    ["tiêu đề", "## Chương trình\n\n### Phần 1\n\nNội dung"],
    ["danh sách", "- Mục một\n- Mục **hai**\n  - Mục con"],
    ["danh sách số bắt đầu từ 3", "3. Ba\n4. Bốn"],
    ["liên kết", "Xem [chính sách](/chinh-sach-bao-mat) và [Zalo](https://zalo.me/123 \"Zalo\")."],
    ["xuống dòng cứng", "Dòng một  \nDòng hai\\\nDòng ba"],
    ["ký tự đặc biệt", "Giá 5*3 = 15, _không_ phải \\*đậm\\*; 1\\. không phải danh sách; # không phải tiêu đề"],
    ["đậm cả liên kết", "**[Đăng ký](/lien-he)** ngay"],
  ])("giữ nghĩa: %s", (_name, markdown) => {
    const output = roundTrip(markdown)
    expect(markdownMeaning(output)).toEqual(markdownMeaning(markdown))
    // Ghi ra lần hai không đổi nữa.
    expect(roundTrip(output)).toBe(output)
  })

  it("xuống dòng mềm thành khoảng trắng (site cũng hiện như vậy)", () => {
    expect(roundTrip("Dòng một\nDòng hai")).toBe("Dòng một Dòng hai")
  })

  it("báo định dạng trình soạn không có, không làm mất nội dung", () => {
    expect(markdownToDoc("| a | b |\n|---|---|\n| 1 | 2 |")).toEqual({ ok: false, unsupported: ["table"] })
    expect(markdownToDoc("> trích dẫn\n\n![ảnh](/a.webp)")).toEqual({ ok: false, unsupported: ["blockquote", "image"] })
    expect(markdownToDoc("- [x] việc")).toEqual({ ok: false, unsupported: ["taskListItem"] })
  })

  it("chuỗi rỗng → một đoạn trống; tài liệu rỗng → chuỗi rỗng", () => {
    expect(markdownToDoc("")).toEqual({ ok: true, doc: { type: "doc", content: [{ type: "paragraph" }] } })
    expect(docToMarkdown({ type: "doc", content: [{ type: "paragraph" }, { type: "paragraph", content: [{ type: "hardBreak" }] }] })).toBe("")
  })

  it("ghi tài liệu từ trình soạn: mark chồng lên nhau, xuống dòng cứng giữa chữ đậm", () => {
    const doc: EditorDoc = {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            { type: "text", text: "Đậm ", marks: [{ type: "bold" }] },
            { type: "text", text: "và nghiêng", marks: [{ type: "italic" }, { type: "bold" }] },
            { type: "hardBreak" },
            { type: "text", text: "tiếp", marks: [{ type: "bold" }] },
          ],
        },
        { type: "orderedList", attrs: { start: 1 }, content: [{ type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Một" }] }] }] },
        { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Liên hệ", marks: [{ type: "link", attrs: { href: "/lien-he" } }] }] },
      ],
    }
    expect(docToMarkdown(doc)).toBe("**Đậm *và nghiêng*\\\ntiếp**\n\n1. Một\n\n## [Liên hệ](/lien-he)")
  })
})
