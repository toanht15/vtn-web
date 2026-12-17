import { describe, expect, it, vi } from "vitest"

import type { StoredLead } from "@/lib/lead-sheet"
import { scrubString } from "@/lib/sentry-scrub"

import { createLeadEmailHandler, leadAdminUrl, leadNotifyEmailsFromEnv, maskPhone, NEW_LEAD_EMAIL_SUBJECT, newLeadEmail, type LeadEmailDeps } from "./lead-email"

const lead: StoredLead = {
  id: "0b6f3c1e-8d2a-4f5b-9c7e-1a2b3c4d5e6f",
  name: "Nguyễn Văn An",
  phone: "0382602840",
  email: "an@example.com",
  birthday: "1990-01-02",
  course: "NVSP Mầm non",
  source: "Khoá học · Form gọi lại · van-thu",
  receivedAt: new Date("2026-11-14T02:30:00.000Z"),
}
const job = { id: "job-1", topic: "lead.email", payload: { leadId: lead.id }, attempts: 1 }

function handler(overrides: Partial<LeadEmailDeps> = {}) {
  const deps: LeadEmailDeps = {
    loadLead: vi.fn().mockResolvedValue(lead),
    recipients: vi.fn().mockResolvedValue(["tuvan@vtn.vn", "admin@vtn.vn"]),
    send: vi.fn().mockResolvedValue(undefined),
    baseUrl: "https://vtn.example",
    ...overrides,
  }
  return { deps, run: (payload: unknown = job.payload) => createLeadEmailHandler(deps)(payload, job) }
}

describe("người nhận email báo Lead (O8 → env)", () => {
  it("LEAD_NOTIFY_EMAILS: tách dấu phẩy / chấm phẩy / khoảng trắng, bỏ trùng và địa chỉ hỏng", () => {
    expect(leadNotifyEmailsFromEnv({ LEAD_NOTIFY_EMAILS: " A@vtn.vn, b@vtn.vn;a@vtn.vn  sai\nc@vtn.vn" })).toEqual(["a@vtn.vn", "b@vtn.vn", "c@vtn.vn"])
  })

  it("không đặt / rỗng → null (gửi cho người dùng có quyền Lead)", () => {
    expect(leadNotifyEmailsFromEnv({})).toBeNull()
    expect(leadNotifyEmailsFromEnv({ LEAD_NOTIFY_EMAILS: " , " })).toBeNull()
  })
})

describe("newLeadEmail — nội dung tối thiểu", () => {
  const message = newLeadEmail({ to: ["tuvan@vtn.vn"], lead, url: leadAdminUrl("https://vtn.example", lead.id) })

  it("có khoá học, Nguồn, giờ Việt Nam, SĐT che bớt và link sang trang Lead", () => {
    expect(message.subject).toBe(NEW_LEAD_EMAIL_SUBJECT)
    expect(message.text).toContain("NVSP Mầm non")
    expect(message.text).toContain(lead.source)
    expect(message.text).toContain("09:30")
    expect(message.text).toContain("14/11/2026")
    expect(message.text).toContain("038****840")
    expect(message.text).toContain(`https://vtn.example/admin/lead/${lead.id}`)
    expect(message.html).toContain(`https://vtn.example/admin/lead/${lead.id}`)
  })

  it("không chứa họ tên, SĐT đầy đủ, email hay ngày sinh — ở cả tiêu đề, chữ thuần lẫn HTML", () => {
    for (const part of [message.subject, message.text, message.html ?? ""]) {
      for (const secret of [lead.name, lead.phone, lead.email!, lead.birthday!]) expect(part).not.toContain(secret)
    }
  })

  it("khách không ghi khoá học → ghi rõ là chưa có", () => {
    expect(newLeadEmail({ to: ["x@vtn.vn"], lead: { ...lead, course: undefined }, url: "https://x" }).text).toContain("(khách chưa ghi)")
  })

  it("maskPhone giữ 3 số đầu + 3 số cuối", () => {
    expect(maskPhone("0382602840")).toBe("038****840")
    expect(maskPhone("84382602840")).toBe("843*****840")
    expect(maskPhone("123456")).toBe("******")
  })
})

describe("createLeadEmailHandler (#170)", () => {
  it("gửi MỘT thư cho mọi người nhận", async () => {
    const { deps, run } = handler()
    await run()

    expect(deps.loadLead).toHaveBeenCalledWith(lead.id)
    expect(deps.send).toHaveBeenCalledOnce()
    expect(vi.mocked(deps.send).mock.calls[0][0]).toMatchObject({ to: ["tuvan@vtn.vn", "admin@vtn.vn"], subject: NEW_LEAD_EMAIL_SUBJECT })
  })

  it("Lead đã bị xoá → xong, không gửi", async () => {
    const { deps, run } = handler({ loadLead: vi.fn().mockResolvedValue(null) })
    await run()
    expect(deps.send).not.toHaveBeenCalled()
  })

  it("payload hỏng → ném lỗi", async () => {
    await expect(handler().run({})).rejects.toThrow(/thiếu leadId/)
  })

  it("chưa có người nhận → ném lỗi để việc nằm chờ thử lại, không bỏ mất", async () => {
    const { deps, run } = handler({ recipients: vi.fn().mockResolvedValue([]) })
    await expect(run()).rejects.toThrow(/Chưa có người nhận/)
    expect(deps.send).not.toHaveBeenCalled()
  })

  it("gửi lỗi → ném lỗi chỉ có mã, không địa chỉ hay dữ liệu khách (vào outbox.last_error và log)", async () => {
    const smtpError = Object.assign(new Error("Can't send mail - all recipients were rejected: 550 <tuvan@vtn.vn> 0382602840"), {
      code: "EENVELOPE",
      responseCode: 550,
    })
    const { run } = handler({ send: vi.fn().mockRejectedValue(smtpError) })
    const error = (await run().then(
      () => new Error("không ném lỗi"),
      (e: unknown) => e as Error,
    ))
    expect(error.message).toBe("Gửi email báo Lead lỗi (EENVELOPE, SMTP 550)")
    expect(scrubString(error.message)).toBe(error.message)

    const resend = handler({ send: vi.fn().mockRejectedValue(new Error("Resend từ chối email (HTTP 422)")) })
    await expect(resend.run()).rejects.toThrow("Gửi email báo Lead lỗi (HTTP 422)")
  })
})
