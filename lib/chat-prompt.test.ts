import { describe, expect, it } from "vitest"

import { WELCOME_TEXT, buildChatRequest } from "@/lib/chat-prompt"

const KNOWLEDGE = "Khoá học: Nghiệp vụ Văn thư Lưu trữ"

describe("buildChatRequest", () => {
  it("loại bỏ message WELCOME (chỉ là UI) khỏi các lượt gửi model", () => {
    const { turns } = buildChatRequest(
      [
        { role: "bot", text: WELCOME_TEXT },
        { role: "user", text: "có khoá nào về văn thư?" },
      ],
      KNOWLEDGE,
    )

    expect(turns).toEqual([{ role: "user", text: "có khoá nào về văn thư?" }])
  })

  it("map role bot → model và user → user", () => {
    const { turns } = buildChatRequest(
      [
        { role: "user", text: "khoá X học gì?" },
        { role: "bot", text: "Khoá X gồm..." },
        { role: "user", text: "thế còn đợt sau?" },
      ],
      KNOWLEDGE,
    )

    expect(turns).toEqual([
      { role: "user", text: "khoá X học gì?" },
      { role: "model", text: "Khoá X gồm..." },
      { role: "user", text: "thế còn đợt sau?" },
    ])
  })

  it("nhúng digest tri thức khoá học vào system prompt", () => {
    const { system } = buildChatRequest([{ role: "user", text: "hi" }], KNOWLEDGE)
    expect(system).toContain(KNOWLEDGE)
  })

  it("system prompt chỉ dẫn trả lời bằng tiếng Việt", () => {
    const { system } = buildChatRequest([{ role: "user", text: "hi" }], KNOWLEDGE)
    expect(system).toContain("tiếng Việt")
  })

  it("system prompt cấm bịa: chỉ trả lời theo dữ liệu, thiếu thì nói chưa có", () => {
    const { system } = buildChatRequest([{ role: "user", text: "hi" }], KNOWLEDGE)
    expect(system).toContain("không bịa")
    expect(system).toContain("chưa có thông tin")
  })

  it("system prompt giữ phạm vi: lạc đề thì kéo về chủ đề khoá học VTN", () => {
    const { system } = buildChatRequest([{ role: "user", text: "hi" }], KNOWLEDGE)
    expect(system).toContain("lạc đề")
  })

  it("system prompt hướng escalation tới hotline và Form đăng ký tư vấn", () => {
    const { system } = buildChatRequest([{ role: "user", text: "hi" }], KNOWLEDGE)
    expect(system).toContain("038.260.2840")
    expect(system).toContain("để lại thông tin")
  })

  it("system prompt cấm xin số điện thoại/thông tin cá nhân trong chat, hướng sang Form (D10)", () => {
    const { system } = buildChatRequest([{ role: "user", text: "hi" }], KNOWLEDGE)
    expect(system).toContain("Không xin số điện thoại")
    expect(system).toContain("Form đăng ký tư vấn")
  })

  it("system prompt yêu cầu trình bày Markdown có danh sách cho dễ đọc", () => {
    const { system } = buildChatRequest([{ role: "user", text: "hi" }], KNOWLEDGE)
    expect(system).toContain("Markdown")
    expect(system).toContain("danh sách")
  })
})
