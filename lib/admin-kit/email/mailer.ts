import { createTransport } from "nodemailer"

// Lớp gửi email chung (#160). Một interface nhỏ — `send({ to, subject, text, html })` — ba cách gửi, chọn theo
// env lúc chạy (cùng một image cho mọi môi trường):
//   1. RESEND_API_KEY có → Resend (HTTP API, không cần SDK).
//   2. SMTP_HOST có → SMTP (máy dev: Mailpit trong compose.dev.yaml, xem thư ở http://localhost:8025).
//   3. Không có gì → chỉ ghi log (dev không bật Mailpit vẫn chạy được; production thì báo cấu hình thiếu).
// Không biết gì về VTN: địa chỉ gửi mặc định và mẫu thư do nơi dùng truyền vào.

export type EmailMessage = {
  /** Một hoặc nhiều người nhận (cùng một thư — mọi người nhận thấy nhau ở ô "Tới"). */
  to: string | readonly string[]
  subject: string
  /** Bản chữ thuần — luôn có (trình đọc thư chặn HTML vẫn đọc được). */
  text: string
  html?: string
}

export type MailTransport = "resend" | "smtp" | "log"

export type Mailer = {
  readonly transport: MailTransport
  /** Ném lỗi nếu bên gửi từ chối; nơi gọi quyết định báo người dùng hay thử lại. */
  send(message: EmailMessage): Promise<void>
}

type Env = Record<string, string | undefined>

export type MailerOptions = {
  /** Địa chỉ gửi khi không đặt EMAIL_FROM, vd `"Tên <no-reply@example.com>"`. */
  defaultFrom: string
  /** Thay `fetch` (test Resend). */
  fetch?: typeof fetch
  /** Thay console (test). */
  logger?: Pick<Console, "info" | "warn">
}

/** Danh sách người nhận dạng mảng. */
export function recipients(to: EmailMessage["to"]): string[] {
  return typeof to === "string" ? [to] : [...to]
}

export const RESEND_ENDPOINT = "https://api.resend.com/emails"

export function mailTransportFromEnv(env: Env): MailTransport {
  if (env.RESEND_API_KEY?.trim()) return "resend"
  if (env.SMTP_HOST?.trim()) return "smtp"
  return "log"
}

export function createMailer(env: Env, options: MailerOptions): Mailer {
  const from = env.EMAIL_FROM?.trim() || options.defaultFrom
  const transport = mailTransportFromEnv(env)
  const logger = options.logger ?? console

  if (transport === "resend") {
    const key = env.RESEND_API_KEY!.trim()
    const doFetch = options.fetch ?? fetch
    return {
      transport,
      async send(message) {
        const response = await doFetch(RESEND_ENDPOINT, {
          method: "POST",
          headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
          body: JSON.stringify({ from, to: recipients(message.to), subject: message.subject, text: message.text, html: message.html }),
          signal: AbortSignal.timeout(15_000),
        })
        // Không đưa body phản hồi vào lỗi: có thể chứa địa chỉ người nhận.
        if (!response.ok) throw new Error(`Resend từ chối email (HTTP ${response.status})`)
      },
    }
  }

  if (transport === "smtp") {
    const port = Number(env.SMTP_PORT) || 587
    const secure = env.SMTP_SECURE === "true" || port === 465
    const user = env.SMTP_USER?.trim()
    const smtp = createTransport({
      host: env.SMTP_HOST!.trim(),
      port,
      secure,
      auth: user ? { user, pass: env.SMTP_PASSWORD ?? "" } : undefined,
      connectionTimeout: 10_000,
      socketTimeout: 15_000,
    })
    return {
      transport,
      async send(message) {
        await smtp.sendMail({ from, to: recipients(message.to), subject: message.subject, text: message.text, html: message.html })
      },
    }
  }

  const production = env.NODE_ENV === "production"
  return {
    transport,
    async send(message) {
      if (production) {
        // Production không in nội dung (link mời/đặt lại mật khẩu là bí mật) — chỉ báo thiếu cấu hình.
        logger.warn(`[email] Chưa cấu hình RESEND_API_KEY hay SMTP_HOST — KHÔNG gửi "${message.subject}".`)
        return
      }
      logger.info(`[email] (chưa cấu hình gửi thư, chỉ ghi log) Tới: ${recipients(message.to).join(", ")}\nTiêu đề: ${message.subject}\n\n${message.text}`)
    },
  }
}
