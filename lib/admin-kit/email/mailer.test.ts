import { describe, expect, it, vi } from "vitest"

import { createMailer, mailTransportFromEnv, RESEND_ENDPOINT } from "./mailer"
import { escapeHtml, renderEmail } from "./render"

const MESSAGE = { to: "a@example.com", subject: "Lời mời", text: "Bấm link: http://x/y", html: "<p>x</p>" }

describe("chọn cách gửi email theo env", () => {
  it("Resend thắng SMTP; không có gì → log", () => {
    expect(mailTransportFromEnv({ RESEND_API_KEY: "re_1", SMTP_HOST: "localhost" })).toBe("resend")
    expect(mailTransportFromEnv({ SMTP_HOST: "localhost" })).toBe("smtp")
    expect(mailTransportFromEnv({ RESEND_API_KEY: " ", SMTP_HOST: "" })).toBe("log")
  })

  it("Resend: POST đúng endpoint, có khoá, gửi từ EMAIL_FROM", async () => {
    const fetch = vi.fn(async () => new Response("{}", { status: 200 }))
    const mailer = createMailer({ RESEND_API_KEY: "re_key", EMAIL_FROM: "VTN <a@vtn.vn>" }, { defaultFrom: "x@y", fetch })
    await mailer.send(MESSAGE)
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe(RESEND_ENDPOINT)
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer re_key")
    expect(JSON.parse(init.body as string)).toMatchObject({ from: "VTN <a@vtn.vn>", to: ["a@example.com"], subject: "Lời mời" })
  })

  it("Resend: nhiều người nhận → một thư, đủ địa chỉ", async () => {
    const fetch = vi.fn(async () => new Response("{}", { status: 200 }))
    await createMailer({ RESEND_API_KEY: "re_key" }, { defaultFrom: "x@y", fetch }).send({ ...MESSAGE, to: ["a@example.com", "b@example.com"] })
    expect(fetch).toHaveBeenCalledOnce()
    const [, init] = fetch.mock.calls[0] as unknown as [string, RequestInit]
    expect(JSON.parse(init.body as string).to).toEqual(["a@example.com", "b@example.com"])
  })

  it("Resend từ chối → ném lỗi không chứa địa chỉ người nhận", async () => {
    const fetch = vi.fn(async () => new Response('{"to":"a@example.com"}', { status: 422 }))
    const mailer = createMailer({ RESEND_API_KEY: "re_key" }, { defaultFrom: "x@y", fetch })
    await expect(mailer.send(MESSAGE)).rejects.toThrow(/HTTP 422/)
    await expect(mailer.send(MESSAGE)).rejects.not.toThrow(/a@example\.com/)
  })

  it("log: dev in cả nội dung; production chỉ cảnh báo, không in link", async () => {
    const logger = { info: vi.fn(), warn: vi.fn() }
    await createMailer({}, { defaultFrom: "x@y", logger }).send(MESSAGE)
    expect(logger.info.mock.calls[0][0]).toContain("http://x/y")
    await createMailer({ NODE_ENV: "production" }, { defaultFrom: "x@y", logger }).send(MESSAGE)
    expect(logger.warn).toHaveBeenCalledOnce()
    expect(logger.warn.mock.calls[0][0]).not.toContain("http://x/y")
  })
})

describe("khung email", () => {
  it("escape nội dung, có nút + link chép tay, bản chữ thuần đủ link", () => {
    const { text, html } = renderEmail({
      heading: "Chào <b>bạn</b>",
      paragraphs: ["A & B"],
      action: { label: "Đặt mật khẩu", url: "https://x.vn/a?token=1&b=2" },
      footer: ["Hết hạn sau 7 ngày."],
      accent: "#5246F2",
    })
    expect(html).toContain("Chào &lt;b&gt;bạn&lt;/b&gt;")
    expect(html).toContain("A &amp; B")
    expect(html).toContain('href="https://x.vn/a?token=1&amp;b=2"')
    expect(html).toContain("#5246F2")
    expect(text).toContain("Đặt mật khẩu: https://x.vn/a?token=1&b=2")
    expect(text).toContain("Hết hạn sau 7 ngày.")
  })

  it("màu lạ không lọt vào style", () => {
    expect(renderEmail({ heading: "x", paragraphs: [], accent: "red;}<script>" }).html).not.toContain("<script>")
    expect(escapeHtml(`"'`)).toBe("&quot;&#39;")
  })
})
