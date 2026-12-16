import { describe, expect, it, vi } from "vitest"

import { LEAD_HONEYPOT } from "@/lib/lead"
import { consentShownAt, submitLead, type LeadDeps } from "@/lib/lead-service"

const body = { name: "Nguyễn Văn An", phone: "0382602840", source: "Khoá học · Form gọi lại · van-thu" }
const now = () => new Date("2026-11-14T09:30:00+07:00")
const receivedAt = now()
const deps = (save: LeadDeps["save"] = vi.fn().mockResolvedValue(undefined)): LeadDeps => ({
  save,
  policyVersion: async () => "2026-12-16",
  now,
})

describe("submitLead — /api/lead ghi DB trước (ADR-0010)", () => {
  it("Lead hợp lệ được ghi kèm thời điểm nhận, phiên bản chính sách và lúc hiện dòng đồng ý", async () => {
    const save = vi.fn().mockResolvedValue(undefined)
    const result = await submitLead({ ...body, consentShownAt: "2026-11-14T02:25:00.000Z" }, deps(save))

    expect(result).toEqual({ ok: true })
    expect(save).toHaveBeenCalledWith({
      ...body,
      receivedAt,
      policyVersion: "2026-12-16",
      consentShownAt: new Date("2026-11-14T02:25:00.000Z"),
    })
  })

  it("Lead lưu nguyên văn (chưa bọc chống công thức — chỉ bản chép Sheet mới bọc)", async () => {
    const save = vi.fn().mockResolvedValue(undefined)
    await submitLead({ ...body, name: "=1+1 An" }, deps(save))
    expect(save.mock.calls[0][0]).toMatchObject({ name: "=1+1 An" })
  })

  it("Lead sai thì không ghi, trả lỗi từng trường", async () => {
    const save = vi.fn()
    const result = await submitLead({ ...body, phone: "12" }, deps(save))

    expect(result).toEqual({ ok: false, error: "invalid", errors: { phone: "Số điện thoại gồm 9–11 chữ số" } })
    expect(save).not.toHaveBeenCalled()
  })

  it("trường quá dài → invalid, không ghi", async () => {
    const save = vi.fn()
    const result = await submitLead({ ...body, name: "a".repeat(101) }, deps(save))

    expect(result).toEqual({ ok: false, error: "invalid", errors: { name: "Họ và tên tối đa 100 ký tự" } })
    expect(save).not.toHaveBeenCalled()
  })

  it("không ghi được DB → unavailable (form hiện màn gửi lỗi), log không kèm dữ liệu khách", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    const result = await submitLead(body, deps(vi.fn().mockRejectedValue(new Error("connect ECONNREFUSED"))))
    const policyFails = await submitLead(body, { ...deps(), policyVersion: () => Promise.reject(new Error("db down")) })

    expect(result).toEqual({ ok: false, error: "unavailable" })
    expect(policyFails).toEqual({ ok: false, error: "unavailable" })
    expect(JSON.stringify(error.mock.calls)).not.toContain(body.phone)
    error.mockRestore()
  })

  it("không còn phụ thuộc Google Sheet: không có cấu hình Sheet vẫn trả thành công", async () => {
    expect(await submitLead(body, deps())).toEqual({ ok: true })
  })
})

describe("consentShownAt — bằng chứng đồng ý (D22)", () => {
  it("giá trị hợp lệ trong 7 ngày trước lúc nhận được giữ", () => {
    expect(consentShownAt("2026-11-14T02:00:00.000Z", receivedAt)).toEqual(new Date("2026-11-14T02:00:00.000Z"))
    expect(consentShownAt(receivedAt.toISOString(), receivedAt)).toEqual(receivedAt)
  })

  it.each([undefined, null, 42, "", "không phải ngày", "2026-11-14T03:00:00.000Z", "2026-11-01T00:00:00.000Z"])(
    "thiếu, sai dạng, ở tương lai hay quá cũ (%j) → lấy lúc nhận",
    (value) => {
      expect(consentShownAt(value, receivedAt)).toEqual(receivedAt)
    },
  )
})

describe("submitLead — ô bẫy bot (báo cáo review P0-3)", () => {
  it("ô bẫy có giá trị → trả thành công giả, không ghi DB", async () => {
    const save = vi.fn()
    const result = await submitLead({ ...body, [LEAD_HONEYPOT]: "https://spam.example" }, deps(save))

    expect(result).toEqual({ ok: true })
    expect(save).not.toHaveBeenCalled()
  })

  it("bot gửi dữ liệu sai vẫn nhận thành công — không học được luật validate", async () => {
    const save = vi.fn()
    const result = await submitLead({ name: "", phone: "x", [LEAD_HONEYPOT]: "y" }, deps(save))

    expect(result).toEqual({ ok: true })
    expect(save).not.toHaveBeenCalled()
  })

  it("ô bẫy để trống (form thật luôn gửi kèm) → Lead ghi bình thường, ô bẫy không lọt vào DB", async () => {
    const save = vi.fn().mockResolvedValue(undefined)
    const result = await submitLead({ ...body, [LEAD_HONEYPOT]: "" }, deps(save))

    expect(result).toEqual({ ok: true })
    expect(save.mock.calls[0][0]).not.toHaveProperty(LEAD_HONEYPOT)
  })
})

describe("submitLead — rate-limit theo IP (#130)", () => {
  it("vượt ngưỡng → rate-limited, không ghi", async () => {
    const save = vi.fn()
    const result = await submitLead(body, { ...deps(save), rateLimit: async () => false })

    expect(result).toEqual({ ok: false, error: "rate-limited" })
    expect(save).not.toHaveBeenCalled()
  })

  it("còn lượt → ghi bình thường", async () => {
    const save = vi.fn().mockResolvedValue(undefined)
    const rateLimit = vi.fn().mockResolvedValue(true)
    expect(await submitLead(body, { ...deps(save), rateLimit })).toEqual({ ok: true })
    expect(rateLimit).toHaveBeenCalledOnce()
  })

  it("Lead sai và ô bẫy bot không tính lượt", async () => {
    const rateLimit = vi.fn().mockResolvedValue(true)
    const save = vi.fn().mockResolvedValue(undefined)
    await submitLead({ ...body, phone: "12" }, { ...deps(save), rateLimit })
    vi.spyOn(console, "warn").mockImplementation(() => {})
    await submitLead({ ...body, [LEAD_HONEYPOT]: "bot" }, { ...deps(save), rateLimit })
    vi.restoreAllMocks()

    expect(rateLimit).not.toHaveBeenCalled()
  })
})

describe("submitLead — Cloudflare Turnstile (#131)", () => {
  it("token sai hoặc thiếu → challenge-failed, không ghi, không trừ lượt", async () => {
    const post = vi.fn()
    const rateLimit = vi.fn().mockResolvedValue(true)
    const verifyHuman = vi.fn().mockResolvedValue(false)
    const result = await submitLead({ ...body, turnstileToken: "sai" }, { ...configured(post), rateLimit, verifyHuman })

    expect(result).toEqual({ ok: false, error: "challenge-failed" })
    expect(verifyHuman).toHaveBeenCalledWith("sai")
    expect(post).not.toHaveBeenCalled()
    expect(rateLimit).not.toHaveBeenCalled()
  })

  it("token hợp lệ → ghi bình thường, token không lọt vào dòng Sheet", async () => {
    const post = vi.fn().mockResolvedValue(true)
    const verifyHuman = vi.fn().mockResolvedValue(true)
    expect(await submitLead({ ...body, turnstileToken: "tok" }, { ...configured(post), verifyHuman })).toEqual({ ok: true })
    expect(verifyHuman).toHaveBeenCalledWith("tok")
    expect(post.mock.calls[0][1]).not.toHaveProperty("turnstileToken")
  })

  it("Lead sai thì báo lỗi từng ô, chưa kiểm token", async () => {
    const verifyHuman = vi.fn().mockResolvedValue(true)
    await submitLead({ ...body, phone: "12" }, { ...configured(vi.fn()), verifyHuman })
    expect(verifyHuman).not.toHaveBeenCalled()
  })
})
