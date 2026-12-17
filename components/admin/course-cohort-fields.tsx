"use client"

import type { CourseCohortOptions } from "@/lib/admin/entities/journal"
import { formatAdminDate } from "@/lib/admin/format"

import { Field } from "./form-field"

export const SELECT_CLASS =
  "flex h-10 w-full rounded-md border border-neutral-300 bg-white px-3 text-sm text-vtn-ink shadow-xs focus-visible:border-vtn-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-primary/30 disabled:cursor-not-allowed disabled:bg-neutral-100 aria-[invalid=true]:border-vtn-accent-ink"

/** Đợt `cohortId` có thuộc khoá `courseId` không (đúng khoá ngoại ghép của DB). */
export function cohortBelongs(options: CourseCohortOptions, courseId: string, cohortId: string): boolean {
  return Boolean(options.find((course) => course.id === courseId)?.cohorts.some((cohort) => cohort.id === cohortId))
}

/**
 * Chọn khoá rồi chọn đợt **của khoá đó** (Nhật ký lớp học, Cảm nhận học viên — #167). Ô Đợt chỉ liệt kê đợt của
 * khoá đang chọn (kể cả đợt đã qua); đổi khoá thì bỏ đợt đã chọn. DB cũng chặn bằng khoá ngoại ghép.
 */
export function CourseCohortFields({
  options,
  courseId,
  cohortId,
  onChange,
  errors,
  labels,
}: {
  options: CourseCohortOptions
  courseId: string
  cohortId: string
  onChange(next: { courseId: string; cohortId: string }): void
  errors: { courseId?: string; cohortId?: string }
  labels: { courseId: string; cohortId: string }
}) {
  const course = options.find((c) => c.id === courseId)
  const cohorts = course?.cohorts ?? []
  // Giá trị cũ không thuộc khoá (nháp lỗi thời): không hiện như đã chọn.
  const cohortValue = cohorts.some((c) => c.id === cohortId) ? cohortId : ""
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <Field name="courseId" label={labels.courseId} error={errors.courseId}>
        {(control) => (
          <select
            {...control}
            className={SELECT_CLASS}
            value={courseId}
            onChange={(event) => {
              const next = event.target.value
              onChange({ courseId: next, cohortId: cohortBelongs(options, next, cohortId) ? cohortId : "" })
            }}
          >
            <option value="">Chọn khoá học…</option>
            {options.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
                {c.status === "ngung_tuyen" ? " (Ngừng tuyển)" : ""}
              </option>
            ))}
          </select>
        )}
      </Field>
      <Field
        name="cohortId"
        label={labels.cohortId}
        error={errors.cohortId}
        hint={course ? (cohorts.length ? "Chỉ hiện đợt của khoá đã chọn, kể cả đợt đã qua." : "Khoá này chưa có đợt nào. Thêm đợt ở màn Khoá học.") : "Chọn khoá học trước."}
      >
        {(control) => (
          <select
            {...control}
            className={SELECT_CLASS}
            value={cohortValue}
            disabled={!course || !cohorts.length}
            onChange={(event) => onChange({ courseId, cohortId: event.target.value })}
          >
            <option value="">Chọn đợt…</option>
            {cohorts.map((c) => (
              <option key={c.id} value={c.id}>
                Đợt {c.code} · khai giảng {formatAdminDate(c.startDate)}
              </option>
            ))}
          </select>
        )}
      </Field>
    </div>
  )
}
