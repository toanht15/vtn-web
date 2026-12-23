import { describe, expect, it } from "vitest"

import { firstParagraphText } from "@/lib/markdown-text"

describe("firstParagraphText — đoạn văn đầu của nội dung Markdown, dạng chữ thường", () => {
  it.each([
    ["đậm, nghiêng, gạch ngang", "Lớp **khai giảng** *đúng hẹn*, __đủ__ _học viên_, ~~hoãn~~.", "Lớp khai giảng đúng hẹn, đủ học viên, hoãn."],
    ["đậm nghiêng lồng nhau", "***Chúc mừng*** **cả *lớp* K37**", "Chúc mừng cả lớp K37"],
    ["liên kết", "Xem [trang khoá](/khoa-hoc) và [**lịch học**](https://x.vn/a_(b) \"Lịch\").", "Xem trang khoá và lịch học."],
    ["liên kết trong chữ đậm", "**[Khoá Văn thư](/khoa-hoc/van_thu_a)** mở lớp", "Khoá Văn thư mở lớp"],
    ["liên kết tự động", "Trang <https://viettinhnguyen.vn/a_b_c>", "Trang https://viettinhnguyen.vn/a_b_c"],
    ["ảnh trong đoạn", "Ảnh lớp ![cả lớp](/a.jpg) đây", "Ảnh lớp đây"],
    ["ký tự thoát", "Giá 5\\*, mã a\\_b, 1\\. \\[x\\](y) \\*\\*không đậm\\*\\*", "Giá 5*, mã a_b, 1. [x](y) **không đậm**"],
    ["code", "Gõ `a_b *c*` nhé", "Gõ a_b *c* nhé"],
    ["xuống dòng mềm và cứng", "Dòng một\ndòng hai  \ndòng ba\\\ndòng bốn", "Dòng một dòng hai dòng ba dòng bốn"],
    ["thực thể HTML", "Hỏi &amp; đáp&nbsp;K37 &lt;b&gt; &#x20;x", "Hỏi & đáp K37 <b> x"],
    ["xuống dòng kiểu Windows", "Đoạn một.\r\n\r\nĐoạn hai.", "Đoạn một."],
  ])("%s", (_name, markdown, expected) => {
    expect(firstParagraphText(markdown)).toBe(expected)
  })

  it.each([
    "2 * 3 và 4 * 5",
    "K37 - K38",
    "ma_khoa_hoc và snake_case",
    "Khách sạn 4*, 5* đều có",
    "5 ** 3 ** 2",
    "Lớp [K37] (tối 2-4-6)",
    "Học phí < 3 triệu > 2 triệu",
    "R&D, 100%",
    "Sĩ số 38 #1 ~ 40",
  ])("giữ nguyên chữ thường: %s", (text) => {
    expect(firstParagraphText(text)).toBe(text)
  })

  it("bỏ qua tiêu đề, ảnh, đường kẻ đứng trước đoạn văn đầu tiên", () => {
    expect(firstParagraphText("## Khai giảng\n\n![lớp](/a.jpg)\n\n---\n\n\n**Sáng nay** lớp mở.\n\nĐoạn sau.")).toBe("Sáng nay lớp mở.")
    expect(firstParagraphText("# Tiêu đề\nĐoạn sát tiêu đề.")).toBe("Đoạn sát tiêu đề.")
    expect(firstParagraphText("Tiêu đề\n===\n\nĐoạn văn.")).toBe("Đoạn văn.")
  })

  it("đoạn văn có danh sách theo sau → chỉ lấy đoạn văn; danh sách đứng trước thì nhường đoạn văn", () => {
    expect(firstParagraphText("Lớp gồm:\n- Lý thuyết\n- Thực hành")).toBe("Lớp gồm:")
    expect(firstParagraphText("- Lý thuyết\n- Thực hành\n\nLớp học tối.")).toBe("Lớp học tối.")
  })

  it("không có đoạn văn nào → lấy danh sách, rồi tới tiêu đề", () => {
    expect(firstParagraphText("## Nội dung\n\n- **Lý thuyết**\n- Thực hành")).toBe("Lý thuyết · Thực hành")
    expect(firstParagraphText("1. Một\n2. Hai")).toBe("Một · Hai")
    expect(firstParagraphText("## Bế giảng **K37** ##")).toBe("Bế giảng K37")
  })

  it("trích dẫn bỏ dấu >; nội dung trống hoặc chỉ có ảnh → chuỗi rỗng", () => {
    expect(firstParagraphText("> Lời *cô giáo*\n> dặn")).toBe("Lời cô giáo dặn")
    expect(firstParagraphText("")).toBe("")
    expect(firstParagraphText("![a](/a.jpg)")).toBe("")
  })

  it("chuỗi dài nhiều dấu lạ không làm treo trang", () => {
    const started = Date.now()
    for (const piece of ["*a", "[", "_a ", "**a", "![", "[a](", "`", "\\", "(", "<a"]) firstParagraphText(piece.repeat(5_000))
    expect(Date.now() - started).toBeLessThan(2_000)
  })
})
