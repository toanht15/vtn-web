import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { Markdown } from "@/components/site/markdown"

const render = (source: string) => renderToStaticMarkup(createElement(Markdown, { source }))

describe("Markdown — tiêu đề", () => {
  // Trang đã có <h1> riêng (tên bài / tên khoá), nội dung không được sinh thêm (#226).
  it("dòng `# …` thành <h2>, cùng kiểu với `## …`", () => {
    const html = render("# Tiêu đề")
    expect(html).not.toContain("<h1")
    expect(html).toBe(render("## Tiêu đề"))
  })

  it("`## …` và `### …` giữ nguyên cấp", () => {
    const html = render("## Hai\n\n### Ba")
    expect(html).toMatch(/<h2[^>]*>Hai<\/h2>/)
    expect(html).toMatch(/<h3[^>]*>Ba<\/h3>/)
  })
})
