import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { generateReply } from "@/lib/gemini"

const request = { system: "Bạn là Trợ lý tư vấn AI của VTN.", turns: [{ role: "user" as const, text: "có khoá nào?" }] }
const API_KEY = "test-gemini-key-123"

function okResponse(text: string) {
  return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  })
}

describe("generateReply (Gemini adapter)", () => {
  const fetchMock = vi.fn<typeof fetch>()

  beforeEach(() => {
    fetchMock.mockReset()
    fetchMock.mockResolvedValue(okResponse("Dạ, có ạ."))
    vi.stubGlobal("fetch", fetchMock)
    vi.stubEnv("GEMINI_API_KEY", API_KEY)
    vi.stubEnv("GEMINI_MODEL", "")
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it("gửi API key qua header x-goog-api-key, KHÔNG để trong URL", async () => {
    await generateReply(request, new AbortController().signal)

    const [url, init] = fetchMock.mock.calls[0]
    expect(String(url)).not.toContain(API_KEY)
    expect(String(url)).not.toContain("key=")
    expect(new Headers(init?.headers).get("x-goog-api-key")).toBe(API_KEY)
  })

  it("chuyển AbortSignal xuống fetch để lời gọi huỷ được khi hết giờ", async () => {
    const controller = new AbortController()

    await generateReply(request, controller.signal)

    expect(fetchMock.mock.calls[0][1]?.signal).toBe(controller.signal)
  })

  it("trả về text trả lời của model", async () => {
    await expect(generateReply(request, new AbortController().signal)).resolves.toBe("Dạ, có ạ.")
  })

  it("thiếu GEMINI_API_KEY → ném lỗi, không gọi mạng", async () => {
    vi.stubEnv("GEMINI_API_KEY", "  ")

    await expect(generateReply(request, new AbortController().signal)).rejects.toThrow("GEMINI_API_KEY")
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("model trả lỗi HTTP → ném lỗi (để orchestration map sang fallback)", async () => {
    fetchMock.mockResolvedValue(new Response("quota exceeded", { status: 429 }))

    await expect(generateReply(request, new AbortController().signal)).rejects.toThrow("429")
  })
})
