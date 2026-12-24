import { asc, desc, eq, lt, sql } from "drizzle-orm"

import { registrationDeadline } from "@/lib/course-catalog"
import { drafts, leads, users } from "@/lib/db/schema"
import { DEFAULT_LEAD_STATUS, type LeadStatus } from "@/lib/lead-status"

import { activityHref, activityType } from "./activity-types"
import { ENTITIES, isEntityType } from "./entities"
import { listPublishedCourses } from "./entities/course"
import { currentCohortOf } from "./entities/course-schema"
import { ADMIN_TIME_ZONE, daysBetween } from "./format"
import { startOfTomorrow } from "./lead-callback"
import { ADMIN_SECTIONS, editPath } from "./paths"
import type { DbOrTx } from "./publishing-store"

// Các khối của Tổng quan (#172, plan §7.1): Lead chờ gọi, Lead 30 ngày, nháp đang dở, đợt sắp hết hạn đăng ký. Mỗi khối
// một hàm đọc; trang /admin chỉ gọi khối người dùng có quyền xem. Không "server-only": pnpm test:db.

/** Số dòng mỗi khối hiện; phần còn lại xem ở màn của khu. */
export const OVERVIEW_LIMIT = 5

/** "Sắp hết hạn": hạn đăng ký của Đợt đang tuyển rơi vào hôm nay … hôm nay + chừng này ngày. */
export const DEADLINE_WINDOW_DAYS = 14

// ── Lead chờ gọi ─────────────────────────────────────────────────────────

export type WaitingLeads = {
  /** Số Lead đang ở trạng thái Mới (chưa ai liên hệ). */
  count: number
  /** Lead chờ lâu nhất trước: khách gửi trước được gọi trước. */
  oldest: { id: string; name: string; phone: string; status: LeadStatus; course: string | null; receivedAt: Date }[]
}

export async function waitingLeads(db: DbOrTx, limit = OVERVIEW_LIMIT): Promise<WaitingLeads> {
  const isNew = eq(leads.status, DEFAULT_LEAD_STATUS)
  const [[{ count }], rows] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(leads).where(isNew),
    db
      .select({ id: leads.id, name: leads.name, phone: leads.phone, course: leads.course, receivedAt: leads.receivedAt })
      .from(leads)
      .where(isNew)
      .orderBy(asc(leads.receivedAt), asc(leads.id))
      .limit(limit),
  ])
  return { count, oldest: rows.map((row) => ({ ...row, status: DEFAULT_LEAD_STATUS })) }
}

// ── Hẹn gọi lại hôm nay ──────────────────────────────────────────────────

export type DueCallbacks = {
  count: number
  /** Giờ hẹn sớm nhất trước, nên lịch quá hẹn đứng đầu. */
  soonest: { id: string; name: string; phone: string; status: LeadStatus; course: string | null; callBackAt: Date }[]
}

/** Lead có lịch hẹn tới hết hôm nay (giờ Việt Nam), kể cả lịch quá hẹn từ những ngày trước. */
export async function dueCallbacks(db: DbOrTx, now: Date = new Date(), limit = OVERVIEW_LIMIT): Promise<DueCallbacks> {
  const due = lt(leads.callBackAt, startOfTomorrow(now))
  const [[{ count }], rows] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(leads).where(due),
    db
      .select({ id: leads.id, name: leads.name, phone: leads.phone, status: leads.status, course: leads.course, callBackAt: leads.callBackAt })
      .from(leads)
      .where(due)
      .orderBy(asc(leads.callBackAt), asc(leads.id))
      .limit(limit),
  ])
  return { count, soonest: rows.map((row) => ({ ...row, status: row.status as LeadStatus, callBackAt: row.callBackAt! })) }
}

// ── Lead 30 ngày ─────────────────────────────────────────────────────────

/** Số Lead nhận mỗi ngày (mọi trạng thái), ngày tính theo giờ Việt Nam, từ ngày `from`. Ngày không có Lead thì không có mặt. */
export async function leadCountsByDay(db: DbOrTx, from: string): Promise<Map<string, number>> {
  const rows = await db
    .select({
      day: sql<string>`to_char(${leads.receivedAt} at time zone ${ADMIN_TIME_ZONE}, 'YYYY-MM-DD')`,
      count: sql<number>`count(*)::int`,
    })
    .from(leads)
    .where(sql`${leads.receivedAt} >= (${from}::date)::timestamp at time zone ${ADMIN_TIME_ZONE}`)
    .groupBy(sql`1`)
  return new Map(rows.map((row) => [row.day, row.count]))
}

// ── Nháp đang dở ─────────────────────────────────────────────────────────

export type PendingDraft = {
  id: string
  typeLabel: string
  label: string
  /** `draft`: chưa từng xuất bản · `changed`: có thay đổi chưa xuất bản (badge của docs/admin-ui.md §2). */
  status: "draft" | "changed"
  savedBy: string | null
  savedAt: Date
  href: string | null
}

export type PendingDraftsSummary = { count: number; latest: PendingDraft[] }

/** Nháp đang lưu (của mọi người), lưu gần nhất trước. */
export async function pendingDrafts(db: DbOrTx, limit = OVERVIEW_LIMIT): Promise<PendingDraftsSummary> {
  const [[{ count }], rows] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(drafts),
    db
      .select({ type: drafts.entityType, id: drafts.entityId, data: drafts.data, savedAt: drafts.updatedAt, savedBy: users.name })
      .from(drafts)
      .leftJoin(users, eq(users.id, drafts.updatedBy))
      .orderBy(desc(drafts.updatedAt), desc(drafts.id))
      .limit(limit),
  ])
  const latest = await Promise.all(
    rows.map(async (row): Promise<PendingDraft> => {
      const entity = isEntityType(row.type) ? ENTITIES[row.type].definition : null
      const published = entity ? await entity.readPublished(db, row.id) : null
      const data = (row.data ?? {}) as Record<string, unknown>
      return {
        id: `${row.type}:${row.id}`,
        typeLabel: activityType(row.type).label,
        label: entity ? entity.label({ ...(published ?? {}), ...data }) : row.type,
        status: published ? "changed" : "draft",
        savedBy: row.savedBy,
        savedAt: row.savedAt,
        href: activityHref(row.type, row.id),
      }
    }),
  )
  return { count, latest }
}

// ── Đợt sắp hết hạn đăng ký ──────────────────────────────────────────────

export type ClosingCohort = {
  courseId: string
  courseTitle: string
  code: string
  /** Hạn đăng ký, `YYYY-MM-DD`. */
  deadline: string
  /** Số ngày còn lại (0 = hết hạn hôm nay). */
  daysLeft: number
  href: string
}

/**
 * Khoá (bản trên site, không tính Ngừng tuyển) có Đợt đang tuyển hết hạn đăng ký trong `windowDays` ngày tới —
 * tính bằng đúng hàm của site (`currentCohort`, `registrationDeadline`), nên khớp đếm ngược khách đang thấy.
 * Hạn gần nhất trước.
 */
export async function closingCohorts(db: DbOrTx, today: string, windowDays = DEADLINE_WINDOW_DAYS): Promise<ClosingCohort[]> {
  const courses = await listPublishedCourses(db)
  return courses
    .flatMap(({ id, data }): ClosingCohort[] => {
      if (data.status === "ngung_tuyen") return []
      const cohort = currentCohortOf(data.cohorts, today)
      if (!cohort?.registrationDeadline) return []
      const deadline = registrationDeadline({ cohorts: [{ ...cohort, registrationDeadline: cohort.registrationDeadline }] }, today)
      if (!deadline) return []
      const daysLeft = daysBetween(today, deadline)
      if (daysLeft > windowDays) return []
      return [{ courseId: id, courseTitle: data.title, code: cohort.code, deadline, daysLeft, href: editPath(ADMIN_SECTIONS.courses, id) }]
    })
    .sort((a, b) => a.deadline.localeCompare(b.deadline) || a.courseTitle.localeCompare(b.courseTitle, "vi"))
}
