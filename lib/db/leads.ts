import { and, eq, gt, sql } from "drizzle-orm"

import { LEAD_EMAIL_TOPIC, LEAD_EMAIL_WINDOW_MS, leadEmailDedupeKey, type LeadEmailPayload } from "@/lib/lead-email"
import { LEAD_SHEET_TOPIC, type LeadSheetPayload, type StoredLead } from "@/lib/lead-sheet"
import type { LeadRecord } from "@/lib/lead-service"

import type { Db } from "./client"
import { enqueueOutbox } from "./outbox"
import { leads, outbox } from "./schema"

// Ghi và đọc bảng `leads` (ADR-0010). Chỉ dùng ở server.

/**
 * Ghi Lead và các việc nền của nó trong MỘT transaction: có dòng `leads` thì chắc chắn có dòng `outbox`,
 * không bao giờ có Lead "quên chép" hay "quên báo".
 * - `lead.sheet`: chép sang Google Sheet — mọi Lead.
 * - `lead.email`: email báo Tư vấn viên (#170) — trừ khi cùng SĐT đã được báo trong 24 giờ trước (D19).
 * Trả id Lead.
 */
export async function insertLead(db: Db, lead: LeadRecord): Promise<string> {
  return db.transaction(async (tx) => {
    const [row] = await tx
      .insert(leads)
      .values({
        name: lead.name,
        phone: lead.phone,
        birthday: lead.birthday ?? null,
        gender: lead.gender ?? null,
        email: lead.email ?? null,
        course: lead.course ?? null,
        source: lead.source,
        policyVersion: lead.policyVersion,
        consentShownAt: lead.consentShownAt,
        receivedAt: lead.receivedAt,
      })
      .returning({ id: leads.id })
    const payload: LeadSheetPayload = { leadId: row.id }
    await enqueueOutbox(tx, {
      topic: LEAD_SHEET_TOPIC,
      payload,
      dedupeKey: `${LEAD_SHEET_TOPIC}:${row.id}`,
      runAt: lead.receivedAt,
    })
    if (!(await notifiedRecently(tx, lead.phone, lead.receivedAt))) {
      const email: LeadEmailPayload = { leadId: row.id }
      await enqueueOutbox(tx, { topic: LEAD_EMAIL_TOPIC, payload: email, dedupeKey: leadEmailDedupeKey(row.id), runAt: lead.receivedAt })
    }
    return row.id
  })
}

type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0]

/**
 * SĐT này đã có email báo Lead (việc `lead.email` của một Lead khác) nhận trong 24 giờ trước `receivedAt` chưa.
 * Khoá advisory theo SĐT tới hết transaction: hai form cùng số gửi cùng lúc chạy lần lượt, chỉ cái đầu được báo.
 * Lead vừa ghi chưa có việc email nên không tự chặn mình.
 */
async function notifiedRecently(tx: Tx, phone: string, receivedAt: Date): Promise<boolean> {
  await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${`${LEAD_EMAIL_TOPIC}:${phone}`}))`)
  const since = new Date(receivedAt.getTime() - LEAD_EMAIL_WINDOW_MS)
  const [row] = await tx
    .select({ id: leads.id })
    .from(leads)
    .innerJoin(outbox, eq(outbox.dedupeKey, sql`${LEAD_EMAIL_TOPIC} || ':' || ${leads.id}`))
    .where(and(eq(leads.phone, phone), gt(leads.receivedAt, since)))
    .limit(1)
  return Boolean(row)
}

/** Lead theo id cho bản chép Sheet; `null` khi không còn. */
export async function readLead(db: Db, id: string): Promise<StoredLead | null> {
  const [row] = await db.select().from(leads).where(eq(leads.id, id))
  if (!row) return null
  const lead: StoredLead = { id: row.id, name: row.name, phone: row.phone, source: row.source, receivedAt: row.receivedAt }
  if (row.birthday) lead.birthday = row.birthday
  if (row.gender) lead.gender = row.gender
  if (row.email) lead.email = row.email
  if (row.course) lead.course = row.course
  return lead
}
