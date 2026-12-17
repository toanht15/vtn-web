import { desc, eq, sql } from "drizzle-orm"

import { registrationDeadline } from "@/lib/course-catalog"
import { drafts, leads, users } from "@/lib/db/schema"

import { activityHref, activityType } from "./activity-types"
import { ENTITIES, isEntityType } from "./entities"
import { listPublishedCourses } from "./entities/course"
import { currentCohortOf } from "./entities/course-schema"
import { daysBetween } from "./format"
import { ADMIN_SECTIONS, editPath } from "./paths"
import type { DbOrTx } from "./publishing-store"

// Ba khối của Tổng quan (#172, plan §7.1): Lead mới, nháp đang dở, đợt sắp hết hạn đăng ký. Mỗi khối một hàm
// đọc; trang /admin chỉ gọi khối người dùng có quyền xem. Không "server-only": pnpm test:db.

/** Số dòng mỗi khối hiện; phần còn lại xem ở màn của khu. */
export const OVERVIEW_LIMIT = 5

/** "Sắp hết hạn": hạn đăng ký của Đợt đang tuyển rơi vào hôm nay … hôm nay + chừng này ngày. */
export const DEADLINE_WINDOW_DAYS = 14

// ── Lead mới ─────────────────────────────────────────────────────────────

export type NewLeadsSummary = {
  /** Số Lead đang ở trạng thái Mới (chưa ai liên hệ). */
  count: number
  /** Lead Mới gần nhất, mới nhất trước. */
  latest: { id: string; name: string; course: string | null; source: string; receivedAt: Date }[]
}

export async function newLeadsSummary(db: DbOrTx, limit = OVERVIEW_LIMIT): Promise<NewLeadsSummary> {
  const isNew = eq(leads.status, "moi")
  const [[{ count }], latest] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(leads).where(isNew),
    db
      .select({ id: leads.id, name: leads.name, course: leads.course, source: leads.source, receivedAt: leads.receivedAt })
      .from(leads)
      .where(isNew)
      .orderBy(desc(leads.receivedAt), desc(leads.id))
      .limit(limit),
  ])
  return { count, latest }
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
