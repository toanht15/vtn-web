// Đọc email E2E gửi ra qua API của Mailpit (#160). Server test gửi SMTP tới Mailpit (playwright.config.ts →
// webServer.env): máy dev chạy `docker compose -f compose.yaml -f compose.dev.yaml up -d mailpit`, CI chạy
// Mailpit làm service container (.github/workflows/ci.yml). Gọi từ tiến trình test (Node), không qua trình
// duyệt — fixture chặn mọi host ngoài site.

export const MAILPIT_URL = process.env.MAILPIT_URL ?? `http://127.0.0.1:${process.env.MAILPIT_UI_PORT ?? 8025}`

export type MailpitMessage = { ID: string; Subject: string; Text: string; HTML: string; To: { Address: string }[] }

async function api<T>(path: string): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${MAILPIT_URL}${path}`)
  } catch {
    throw new Error(
      `E2E: không gọi được Mailpit ở ${MAILPIT_URL} — chạy: docker compose -f compose.yaml -f compose.dev.yaml up -d mailpit`,
    )
  }
  if (!response.ok) throw new Error(`Mailpit ${path}: HTTP ${response.status}`)
  return (await response.json()) as T
}

/** Chờ thư mới nhất gửi tới `to` có tiêu đề chứa `subject` (sau mốc `since`). */
export async function waitForEmail(to: string, subject: string, { since = new Date(0), timeoutMs = 10_000 } = {}): Promise<MailpitMessage> {
  const deadline = Date.now() + timeoutMs
  const query = encodeURIComponent(`to:"${to}" subject:"${subject}"`)
  while (Date.now() < deadline) {
    const { messages } = await api<{ messages: { ID: string; Created: string }[] }>(`/api/v1/search?query=${query}&limit=5`)
    const latest = messages.find((m) => new Date(m.Created) >= since)
    if (latest) return api<MailpitMessage>(`/api/v1/message/${latest.ID}`)
    await new Promise((resolve) => setTimeout(resolve, 250))
  }
  throw new Error(`E2E: không thấy email "${subject}" gửi tới ${to} trong Mailpit`)
}

/** Link đặt mật khẩu trong thư (bản chữ thuần). */
export function passwordLink(message: MailpitMessage): string {
  const match = message.Text.match(/https?:\/\/\S+\/admin\/dat-mat-khau\?\S+/)
  if (!match) throw new Error(`E2E: thư "${message.Subject}" không có link đặt mật khẩu`)
  return match[0]
}
