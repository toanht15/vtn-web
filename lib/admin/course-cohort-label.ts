import { registrationDeadline } from "@/lib/course-catalog"

import { type CohortData, currentCohortOf } from "./entities/course-schema"
import { daysBetween, formatAdminDate } from "./format"

// Nhãn Đợt đang tuyển trong Trang quản trị (cột danh sách Khoá học, bảng Đợt) — tính bằng đúng hàm của site
// (`currentCohort`, `registrationDeadline` ở lib/course-catalog.ts), "hôm nay" theo giờ Việt Nam.

/** Từ số ngày này trở xuống là "sắp hết hạn". */
export const URGENT_DAYS = 7

export type CurrentCohortLabel = {
  code: string
  /** Mốc sắp tới: "hạn 20/01", "hết hạn đăng ký", "khai giảng 01/02". */
  detail: string
  /** Còn 7 ngày đăng ký trở xuống (docs/admin-ui.md §1: được tô đỏ). */
  urgent: boolean
  /** Phần sau "Đang tuyển · " ở bảng Đợt: "còn 5 ngày", "hết hạn đăng ký"… */
  short: string
  /** Site đang hiện đếm ngược tới hạn đăng ký của đợt này. */
  countdown: boolean
}

export function currentCohortLabel(cohorts: readonly CohortData[], today: string): CurrentCohortLabel | null {
  const cohort = currentCohortOf(cohorts, today)
  if (!cohort) return null
  const deadline = registrationDeadline({ cohorts: [{ ...cohort, registrationDeadline: cohort.registrationDeadline || undefined }] }, today)
  if (deadline) {
    const days = daysBetween(today, deadline)
    const short = days === 0 ? "hết hạn hôm nay" : `còn ${days} ngày`
    return { code: cohort.code, detail: `hạn ${formatAdminDate(deadline, today)}`, short, countdown: true, urgent: days <= URGENT_DAYS }
  }
  if (cohort.registrationDeadline) return { code: cohort.code, detail: "hết hạn đăng ký", short: "hết hạn đăng ký", countdown: false, urgent: false }
  return { code: cohort.code, detail: `khai giảng ${formatAdminDate(cohort.startDate, today)}`, short: "chưa có hạn đăng ký", countdown: false, urgent: false }
}
