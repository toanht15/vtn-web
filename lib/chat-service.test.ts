import { describe, expect, it, vi } from "vitest"

import { FALLBACK_TEXT } from "@/lib/chat-prompt"
import { handleChatMessages } from "@/lib/chat-service"

const data = { courses: [], categories: [], universities: [] }
const messages = [{ role: "user" as const, text: "có khoá nào về văn thư?" }]

describe("handleChatMessages", () => {
  it("trả về reply của provider khi thành công", async () => {
    const result = await handleChatMessages(messages, {
      data,
      generateReply: async () => "Dạ, VTN có khoá Văn thư – Lưu trữ.",
    })

    expect(result).toEqual({ reply: "Dạ, VTN có khoá Văn thư – Lưu trữ." })
  })

  it("map MỌI lỗi provider sang cùng một fallback thân thiện + cờ error", async () => {
    const result = await handleChatMessages(messages, {
      data,
      generateReply: async () => {
        throw new Error("429 Too Many Requests")
      },
    })

    expect(result).toEqual({ reply: FALLBACK_TEXT, error: true })
  })

  it("không để lỗi/raw error lọt ra ngoài (cùng fallback cho mọi loại lỗi)", async () => {
    const timeout = await handleChatMessages(messages, {
      data,
      generateReply: async () => {
        throw new Error("network timeout")
      },
    })
    const badKey = await handleChatMessages(messages, {
      data,
      generateReply: async () => {
        throw new Error("API key invalid")
      },
    })

    expect(timeout.reply).toBe(FALLBACK_TEXT)
    expect(badKey.reply).toBe(FALLBACK_TEXT)
    expect(timeout.reply).not.toContain("timeout")
    expect(badKey.reply).not.toContain("API key")
  })

  it("log lỗi thật ở server (để debug) nhưng không trả cho người dùng", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {})
    await handleChatMessages(messages, {
      data,
      generateReply: async () => {
        throw new Error("boom")
      },
    })

    expect(spy).toHaveBeenCalled()
    spy.mockRestore()
  })
})
