import { eq } from "drizzle-orm"

import { LEAD_SHEET_TOPIC, type LeadSheetPayload, type StoredLead } from "@/lib/lead-sheet"
import type { LeadRecord } from "@/lib/lead-service"

import type { Db } from "./client"
import { enqueueOutbox } from "./outbox"
import { leads } from "./schema"

// Ghi và đọc bảng `leads` (ADR-0010). Chỉ dùng ở server.

/**
 * Ghi Lead và việc chép sang Sheet trong MỘT transaction: có dòng `leads` thì chắc chắn có dòng
 * `outbox`, không bao giờ có Lead "quên chép". Việc nền mới cho Lead (vd email báo Tư vấn viên, #170)
 * thêm `enqueueOutbox` ở đây. Trả id Lead.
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
    return row.id
  })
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
