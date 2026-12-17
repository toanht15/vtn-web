import { createMailer, type Mailer } from "@/lib/admin-kit/email/mailer"
import { siteUrl } from "@/lib/site-config"

import { DEFAULT_EMAIL_FROM } from "./emails"

// Mailer của app (lib/admin-kit/email): Resend / SMTP (Mailpit ở máy dev) / chỉ ghi log, theo env lúc chạy.
// Không "server-only" để test DB và lệnh CLI dùng lại được; client không bao giờ import file này.

const holder = globalThis as typeof globalThis & { __vtnMailer?: Mailer }

export function getMailer(): Mailer {
  holder.__vtnMailer ??= createMailer(process.env, { defaultFrom: DEFAULT_EMAIL_FROM })
  return holder.__vtnMailer
}

/**
 * URL gốc cho link trong email: BETTER_AUTH_URL (URL trình duyệt mở app — staging phải đặt). Không lấy từ
 * header Host của request: kẻ gian gửi Host giả sẽ nhận được link đặt lại mật khẩu trỏ về máy của họ.
 */
export function appBaseUrl(env: Record<string, string | undefined> = process.env): string {
  return env.BETTER_AUTH_URL?.trim() || siteUrl
}
