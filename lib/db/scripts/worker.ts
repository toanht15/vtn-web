// Worker nền: xử lý bảng `outbox` (ADR-0010, plan §3). Cùng image với site, lệnh khởi động khác:
//   máy dev:  pnpm worker
//   image:    node db/worker.mjs   (service `worker` trong compose.yaml)
// Việc hiện có: chép Lead sang Google Sheet (`lead.sheet`), email báo Lead mới cho Tư vấn viên (`lead.email`, #170).
// Vận hành: docs/ops/outbox.md.
//
// File này là điểm ráp của tiến trình worker, nên được import cả khu admin (handler email cần mailer, người dùng
// và phân quyền của Trang quản trị) — eslint.config.mjs miễn nó khỏi ranh giới site/admin như proxy.ts.
import { writeFileSync } from "node:fs"

import { createLeadEmailHandler, leadEmailRecipients } from "../../admin/lead-email"
import { appBaseUrl, getMailer } from "../../admin/mailer"
import { LEAD_EMAIL_TOPIC } from "../../lead-email"
import { createLeadSheetHandler, LEAD_SHEET_TOPIC, leadSheetConfigFromEnv, postToAppsScript } from "../../lead-sheet"
import type { OutboxHandler } from "../../outbox"
import { runOutboxWorker } from "../../outbox-worker"
import { createDb, databaseUrlFromEnv } from "../client"
import { readLead } from "../leads"
import { createOutboxStore } from "../outbox"

const DEFAULT_POLL_MS = 5_000

function pollMsFromEnv(): number {
  const value = Number(process.env.OUTBOX_POLL_SECONDS)
  return Number.isFinite(value) && value > 0 ? value * 1000 : DEFAULT_POLL_MS
}

async function main() {
  const { db, close } = createDb(databaseUrlFromEnv())
  const handlers: Record<string, OutboxHandler> = {}

  const sheet = leadSheetConfigFromEnv()
  if (sheet) {
    handlers[LEAD_SHEET_TOPIC] = createLeadSheetHandler({ ...sheet, loadLead: (id) => readLead(db, id), post: postToAppsScript })
  } else {
    // Lead vẫn ghi DB bình thường; việc chép nằm chờ trong outbox tới khi cấu hình xong và khởi động lại worker.
    console.warn("[worker] Chưa cấu hình LEAD_SHEET_WEBHOOK_URL / LEAD_SHEET_SECRET: chưa chép Lead sang Google Sheet")
  }

  // Email luôn có handler: chưa cấu hình gửi thư thì mailer chỉ ghi log (lib/admin-kit/email/mailer.ts).
  const mailer = getMailer()
  handlers[LEAD_EMAIL_TOPIC] = createLeadEmailHandler({
    loadLead: (id) => readLead(db, id),
    recipients: () => leadEmailRecipients(db),
    send: (message) => mailer.send(message),
    baseUrl: appBaseUrl(),
  })
  if (mailer.transport === "log") console.warn("[worker] Chưa cấu hình RESEND_API_KEY / SMTP_HOST: email báo Lead chỉ ghi log")

  // Healthcheck của compose kiểm tra file này được chạm gần đây (worker còn sống và DB trả lời).
  const heartbeat = process.env.OUTBOX_HEARTBEAT_FILE
  const onAlive = heartbeat ? () => writeFileSync(heartbeat, new Date().toISOString()) : undefined

  const controller = new AbortController()
  for (const signal of ["SIGTERM", "SIGINT"] as const) {
    process.once(signal, () => {
      console.log(`[worker] Nhận ${signal}, làm nốt lượt đang chạy rồi dừng`)
      controller.abort()
    })
  }

  console.log(`[worker] Bắt đầu, topic: ${Object.keys(handlers).join(", ") || "(không có)"}`)
  try {
    await runOutboxWorker({ store: createOutboxStore(db), handlers, pollMs: pollMsFromEnv(), signal: controller.signal, onAlive })
  } finally {
    await close()
  }
  console.log("[worker] Đã dừng")
}

main().catch((error: unknown) => {
  console.error(error)
  process.exit(1)
})
