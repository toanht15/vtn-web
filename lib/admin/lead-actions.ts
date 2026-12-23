"use server"

import { revalidatePath } from "next/cache"

import { PUBLISHING_MESSAGES } from "@/lib/admin-kit/publishing/messages"
import { getContentDb } from "@/lib/db/server"

import { hasAdminSession, requirePermission } from "./auth"
import { changeLeadStatus, LEAD_CHANGE_ERRORS, type LeadChangeResult, retryLeadSheet, saveLeadNote } from "./leads"
import { ADMIN_SECTIONS } from "./paths"

// Server Action của màn Lead (#171). Mỗi action tự kiểm quyền — layout không chặn được action. Không log nội
// dung Lead; lỗi trả về là câu tiếng Việt cố định (LEAD_CHANGE_ERRORS). Hết phiên thì trả lời, không chuyển trang: ghi
// chú đang gõ còn nguyên (như publishing-actions.ts, #248).

export type LeadActionResult = { ok: true; changed: boolean } | { ok: false; error: string }

const SIGNED_OUT: LeadActionResult = {
  ok: false,
  error: `${PUBLISHING_MESSAGES.signedOut.title}. ${PUBLISHING_MESSAGES.signedOut.body}`,
}

function toActionResult(result: LeadChangeResult): LeadActionResult {
  if (!result.ok) return { ok: false, error: LEAD_CHANGE_ERRORS[result.reason] }
  if (result.changed) revalidatePath(ADMIN_SECTIONS.leads, "layout")
  return result
}

/** `expected`: trạng thái đang hiện trên màn của người bấm (chống ghi đè khi hai người cùng xử lý). */
export async function changeLeadStatusAction(leadId: string, status: string, expected: string): Promise<LeadActionResult> {
  if (!(await hasAdminSession())) return SIGNED_OUT
  const actor = await requirePermission("leads.manage")
  return toActionResult(await changeLeadStatus(getContentDb(), actor, leadId, status, expected))
}

export async function saveLeadNoteAction(leadId: string, note: string, base: string): Promise<LeadActionResult> {
  if (!(await hasAdminSession())) return SIGNED_OUT
  const actor = await requirePermission("leads.manage")
  return toActionResult(await saveLeadNote(getContentDb(), actor, leadId, note, base))
}

export async function retryLeadSheetAction(leadId: string): Promise<LeadActionResult> {
  if (!(await hasAdminSession())) return SIGNED_OUT
  const actor = await requirePermission("leads.manage")
  return toActionResult(await retryLeadSheet(getContentDb(), actor, leadId))
}
