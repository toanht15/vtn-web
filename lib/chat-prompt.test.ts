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
})
