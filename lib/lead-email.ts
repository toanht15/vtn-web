// Email báo Lead mới cho Tư vấn viên (#170, D19): phần site biết — topic outbox, payload và luật "tối đa một
// email / SĐT / 24 giờ". Việc ghi (cùng transaction với Lead) ở lib/db/leads.ts; handler gửi thư (người nhận,
// mẫu thư, mailer) ở lib/admin/lead-email.ts, worker nền (lib/db/scripts/worker.ts) đăng ký nó.

/** Topic outbox của email báo một Lead mới. Payload: `{ leadId }`. */
export const LEAD_EMAIL_TOPIC = "lead.email"

export type LeadEmailPayload = { leadId: string }

/**
 * D19: cùng SĐT gửi lại trong khoảng này sau lần đã báo → không báo thêm (Lead vẫn ghi riêng, màn Lead nhóm
 * theo SĐT và cảnh báo gửi trùng). Tính theo lúc nhận Lead (`leads.received_at`).
 */
export const LEAD_EMAIL_WINDOW_MS = 24 * 60 * 60_000

export const leadEmailDedupeKey = (leadId: string) => `${LEAD_EMAIL_TOPIC}:${leadId}`
