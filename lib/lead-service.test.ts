import { describe, expect, it, vi } from "vitest"

import { submitLead } from "@/lib/lead-service"

const body = { name: "Nguyễn Văn An", phone: "0382602840", source: "Khoá học · Form gọi lại · van-thu" }
const now = () => new Date("2026-11-14T09:30:00+07:00")

describe("submitLead — /api/lead (ADR-0007)", () => {
  it("Lead hợp lệ được gửi sang Apps Script kèm thời điểm nhận", async () => {
    const post = vi.fn().mockResolvedValue(true)
    const result = await submitLead(body, { endpoint: "https://script.example/exec", post, now })

    expect(result).toEqual({ ok: true })
    expect(post).toHaveBeenCalledWith("https://script.example/exec", {
      ...body,
      receivedAt: "2026-11-14T02:30:00.000Z",
    })
  })
  it("Lead sai thì không gửi đi, trả lỗi từng trường", async () => {
    const post = vi.fn()
    const result = await submitLead({ ...body, phone: "12" }, { endpoint: "https://script.example/exec", post, now })

    expect(result).toEqual({ ok: false, error: "invalid", errors: { phone: "Số điện thoại gồm 9–11 chữ số" } })
    expect(post).not.toHaveBeenCalled()
  })

  it("chưa cấu hình URL Apps Script → lỗi rõ ràng, không giả thành công", async () => {
    const post = vi.fn()
    const result = await submitLead(body, { endpoint: undefined, post, now })

    expect(result).toEqual({ ok: false, error: "not-configured" })
    expect(post).not.toHaveBeenCalled()
  })

  it("Apps Script lỗi hoặc mất mạng → upstream (form hiện màn gửi lỗi)", async () => {
    const refused = await submitLead(body, { endpoint: "https://x", post: vi.fn().mockResolvedValue(false), now })
    const thrown = await submitLead(body, { endpoint: "https://x", post: vi.fn().mockRejectedValue(new Error("timeout")), now })

    expect(refused).toEqual({ ok: false, error: "upstream" })
    expect(thrown).toEqual({ ok: false, error: "upstream" })
  })
})
