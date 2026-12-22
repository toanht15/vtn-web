"use client"

import { Plus, Trash2 } from "lucide-react"

import { Input } from "@/components/ui/input"
import { currentCohortLabel } from "@/lib/admin/course-cohort-label"
import { type CohortData, type CohortField, cohortIssues, currentCohortOf, emptyCohort, isIsoDate } from "@/lib/admin/entities/course-schema"
import { cn } from "@/lib/utils"

// Bảng Đợt sửa tại chỗ trong trang sửa Khoá học (docs/admin-ui.md §4 → Danh sách con): mỗi dòng một Đợt, `+
// Thêm đợt` ở dưới, nút xoá từng dòng. Đợt đang tuyển (đúng quy tắc của site: đợt khai giảng gần nhất ở tương
// lai) gắn nhãn tím; đợt đã khai giảng để chữ xám. Đợt đang được Nhật ký / Cảm nhận trỏ tới không xoá được.

export function CohortTable({
  cohorts,
  onChange,
  today,
  referenced,
  error,
  showIssues,
}: {
  cohorts: CohortData[]
  onChange: (cohorts: CohortData[]) => void
  /** Hôm nay (giờ Việt Nam), `YYYY-MM-DD`. */
  today: string
  /** id đợt → nơi đang trỏ tới (Nhật ký lớp học, Cảm nhận học viên). */
  referenced: Record<string, string[]>
  /** Lỗi Xuất bản của trường `cohorts`. */
  error?: string
  /** Tô đỏ từng ô lỗi (sau khi Xuất bản bị từ chối). */
  showIssues: boolean
}) {
  const current = currentCohortOf(cohorts, today)
  const currentLabel = currentCohortLabel(cohorts, today)
  const issues = showIssues ? cohortIssues(cohorts) : new Map<string, Partial<Record<CohortField, string>>>()

  const update = (id: string, patch: Partial<CohortData>) => onChange(cohorts.map((cohort) => (cohort.id === id ? { ...cohort, ...patch } : cohort)))

  return (
    <div className="space-y-3">
      <p className="text-xs text-neutral-500">
        Đợt đang tuyển là đợt có ngày khai giảng gần nhất sau hôm nay. Site hiện đợt đó cạnh tên khoá, và đếm ngược tới hạn
        đăng ký nếu còn hạn.
      </p>
      {cohorts.length ? (
        <div className="relative overflow-x-auto rounded-xl border border-neutral-200 bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-neutral-200 bg-neutral-50 text-xs font-medium text-neutral-500">
              <tr>
                <th scope="col" className="px-3 py-2 font-medium">Mã đợt</th>
                <th scope="col" className="px-3 py-2 font-medium">Khai giảng</th>
                <th scope="col" className="px-3 py-2 font-medium">Hạn đăng ký</th>
                <th scope="col" className="px-3 py-2 font-medium">Số buổi</th>
                <th scope="col" className="px-3 py-2 font-medium">Lịch học</th>
                <th scope="col" className="px-3 py-2 font-medium">
                  <span className="sr-only">Xoá</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {cohorts.map((cohort, index) => {
                const row = issues.get(cohort.id) ?? {}
                const isCurrent = current?.id === cohort.id
                const past = isIsoDate(cohort.startDate) && cohort.startDate <= today
                const refs = referenced[cohort.id] ?? []
                const rowName = cohort.code.trim() || `dòng ${index + 1}`
                const cell = (field: CohortField, label: string, input: Parameters<typeof Input>[0]) => (
                  <>
                    <Input
                      {...input}
                      aria-label={`${label}, đợt ${rowName}`}
                      aria-invalid={row[field] ? true : undefined}
                      title={row[field]}
                      className={cn("h-9 text-sm", past && !isCurrent && "text-neutral-500", input.className)}
                    />
                    {row[field] ? <p className="mt-1 text-xs font-medium text-vtn-accent-ink">{row[field]}</p> : null}
                  </>
                )
                return (
                  <tr
                    key={cohort.id}
                    className={cn("border-b border-neutral-100 align-top last:border-0", isCurrent && "bg-vtn-primary/5")}
                    aria-current={isCurrent ? "true" : undefined}
                  >
                    <td className="w-28 px-3 py-2">
                      {cell("code", "Mã đợt", { value: cohort.code, maxLength: 20, onChange: (e) => update(cohort.id, { code: e.target.value }) })}
                      {isCurrent && currentLabel ? (
                        <span className="mt-1.5 inline-block whitespace-nowrap rounded-full bg-vtn-primary px-2 py-0.5 text-xs font-medium text-white">
                          Đang tuyển · {currentLabel.short}
                        </span>
                      ) : past ? (
                        <span className="mt-1.5 inline-block text-xs text-neutral-500">Đã khai giảng</span>
                      ) : null}
                    </td>
                    <td className="w-40 px-3 py-2">
                      {cell("startDate", "Ngày khai giảng", { type: "date", value: cohort.startDate, onChange: (e) => update(cohort.id, { startDate: e.target.value }) })}
                    </td>
                    <td className="w-40 px-3 py-2">
                      {cell("registrationDeadline", "Hạn đăng ký", {
                        type: "date",
                        value: cohort.registrationDeadline,
                        onChange: (e) => update(cohort.id, { registrationDeadline: e.target.value }),
                      })}
                    </td>
                    <td className="w-24 px-3 py-2">
                      {cell("sessionCount", "Số buổi", {
                        type: "number",
                        min: 1,
                        inputMode: "numeric",
                        value: Number.isFinite(cohort.sessionCount) && cohort.sessionCount > 0 ? String(cohort.sessionCount) : "",
                        onChange: (e) => update(cohort.id, { sessionCount: e.target.value === "" ? 0 : Math.trunc(Number(e.target.value)) || 0 }),
                      })}
                    </td>
                    <td className="px-3 py-2">
                      {cell("schedule", "Lịch học", { value: cohort.schedule, maxLength: 300, onChange: (e) => update(cohort.id, { schedule: e.target.value }) })}
                    </td>
                    <td className="w-12 px-1 py-2 text-right">
                      <button
                        type="button"
                        disabled={refs.length > 0}
                        aria-label={`Xoá đợt ${rowName}`}
                        title={refs.length ? `Không xoá được: ${refs.join("; ")} đang trỏ tới đợt này.` : `Xoá đợt ${rowName}`}
                        onClick={() => onChange(cohorts.filter((c) => c.id !== cohort.id))}
                        className="inline-flex size-9 items-center justify-center rounded-md text-vtn-accent-ink hover:bg-vtn-accent/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-primary disabled:cursor-not-allowed disabled:text-neutral-300 disabled:hover:bg-transparent"
                      >
                        <Trash2 aria-hidden className="size-4" />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-6 text-center text-sm text-neutral-600">
          Chưa có đợt nào. Khoá không có đợt đang tuyển sẽ không hiện đếm ngược trên site.
        </div>
      )}
      {cohorts.length && !current ? (
        <p className="text-xs text-neutral-500">Không có đợt nào khai giảng sau hôm nay: site không hiện đợt đang tuyển và không đếm ngược.</p>
      ) : null}
      {Object.keys(referenced).length ? (
        <p className="text-xs text-neutral-500">Đợt có Nhật ký lớp học hoặc Cảm nhận học viên trỏ tới thì không xoá được (nút xoá mờ).</p>
      ) : null}
      {error ? (
        <p role="alert" className="text-xs font-medium text-vtn-accent-ink">
          {error}
        </p>
      ) : null}
      <button
        type="button"
        onClick={() => onChange([...cohorts, emptyCohort(crypto.randomUUID())])}
        className="inline-flex h-10 items-center gap-1.5 rounded-md border border-dashed border-vtn-primary/50 px-3 text-sm font-medium text-vtn-primary hover:bg-vtn-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-primary"
      >
        <Plus aria-hidden className="size-4" />
        Thêm đợt
      </button>
    </div>
  )
}
