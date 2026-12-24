"use client"

import { Plus, Trash2 } from "lucide-react"

import { Button } from "@/lib/admin-kit/ui/button"
import { Input } from "@/lib/admin-kit/ui/input"
import { Textarea } from "@/lib/admin-kit/ui/textarea"
import { currentCohortLabel } from "@/lib/admin/course-cohort-label"
import { type CohortData, type CohortField, cohortIssues, currentCohortOf, emptyCohort, isIsoDate } from "@/lib/admin/entities/course-schema"
import { cn } from "@/lib/utils"

// Bảng Đợt sửa tại chỗ trong trang sửa Khoá học (docs/admin-ui.md §4 → Danh sách con): mỗi dòng một Đợt, `+
// Thêm đợt` ở dưới, nút xoá từng dòng. Đợt đang tuyển (đúng quy tắc của site: đợt khai giảng gần nhất ở tương
// lai) ghi "Đang tuyển"; đợt đã khai giảng để chữ xám. Đợt đang được Nhật ký / Cảm nhận trỏ tới không xoá được.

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
      <p className="text-sm text-ad-m">
        Đợt đang tuyển là đợt có ngày khai giảng gần nhất sau hôm nay. Site hiện đợt đó cạnh tên khoá, và đếm ngược tới hạn
        đăng ký nếu còn hạn.
      </p>
      {cohorts.length ? (
        <div className="relative overflow-x-auto rounded-[18px] border border-ad-ln">
          <table className="w-full min-w-[660px] table-fixed max-md:min-w-[760px] text-left text-[15px]">
            <thead className="border-b border-ad-ln text-sm text-ad-m">
              <tr>
                <th scope="col" className="w-27 py-2.5 pr-1.5 pl-3 font-medium">Mã đợt</th>
                <th scope="col" className="w-39 px-1.5 py-2.5 font-medium">Khai giảng</th>
                <th scope="col" className="w-39 px-1.5 py-2.5 font-medium">Hạn đăng ký</th>
                <th scope="col" className="w-20 px-1.5 py-2.5 font-medium">Số buổi</th>
                <th scope="col" className="px-1.5 py-2.5 font-medium">Lịch học</th>
                <th scope="col" className="w-13 py-2.5">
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
                const control = (field: CohortField, label: string) => ({
                  "aria-label": `${label}, đợt ${rowName}`,
                  "aria-invalid": row[field] ? (true as const) : undefined,
                  title: row[field],
                  className: cn("h-11 px-2.5", past && !isCurrent && "text-ad-m"),
                })
                const issue = (field: CohortField) => (row[field] ? <p className="mt-1 text-sm font-medium text-ad-red">{row[field]}</p> : null)
                const cell = (field: CohortField, label: string, input: Parameters<typeof Input>[0]) => (
                  <>
                    <Input {...input} {...control(field, label)} />
                    {issue(field)}
                  </>
                )
                const schedule = control("schedule", "Lịch học")
                return (
                  <tr
                    key={cohort.id}
                    className={cn("border-b border-ad-ln align-top last:border-0", isCurrent && "bg-ad-s2")}
                    aria-current={isCurrent ? "true" : undefined}
                  >
                    <td className="py-2 pr-1.5 pl-3">
                      {cell("code", "Mã đợt", { value: cohort.code, maxLength: 20, onChange: (e) => update(cohort.id, { code: e.target.value }) })}
                      {isCurrent && currentLabel ? (
                        <span className="mt-1.5 inline-block text-sm leading-tight font-bold text-ad-a">
                          Đang tuyển · {currentLabel.short}
                        </span>
                      ) : past ? (
                        <span className="mt-1.5 inline-block text-sm text-ad-m">Đã khai giảng</span>
                      ) : null}
                    </td>
                    <td className="px-1.5 py-2">
                      {cell("startDate", "Ngày khai giảng", { type: "date", value: cohort.startDate, onChange: (e) => update(cohort.id, { startDate: e.target.value }) })}
                    </td>
                    <td className="px-1.5 py-2">
                      {cell("registrationDeadline", "Hạn đăng ký", {
                        type: "date",
                        value: cohort.registrationDeadline,
                        onChange: (e) => update(cohort.id, { registrationDeadline: e.target.value }),
                      })}
                    </td>
                    <td className="px-1.5 py-2">
                      {cell("sessionCount", "Số buổi", {
                        type: "number",
                        min: 1,
                        inputMode: "numeric",
                        value: Number.isFinite(cohort.sessionCount) && cohort.sessionCount > 0 ? String(cohort.sessionCount) : "",
                        onChange: (e) => update(cohort.id, { sessionCount: e.target.value === "" ? 0 : Math.trunc(Number(e.target.value)) || 0 }),
                      })}
                    </td>
                    <td className="px-1.5 py-2">
                      {/* Lịch học dài hơn cột: ô tự cao thêm để đọc được cả câu. Vẫn là một dòng chữ, không nhận xuống dòng. */}
                      <Textarea
                        {...schedule}
                        rows={1}
                        value={cohort.schedule}
                        maxLength={300}
                        onChange={(e) => update(cohort.id, { schedule: e.target.value.replace(/\n/g, " ") })}
                        className={cn(schedule.className, "h-auto min-h-11 resize-none py-2")}
                      />
                      {issue("schedule")}
                    </td>
                    <td className="px-1 py-2">
                      <button
                        type="button"
                        disabled={refs.length > 0}
                        aria-label={`Xoá đợt ${rowName}`}
                        title={refs.length ? `Không xoá được: ${refs.join("; ")} đang trỏ tới đợt này.` : `Xoá đợt ${rowName}`}
                        onClick={() => onChange(cohorts.filter((c) => c.id !== cohort.id))}
                        className="inline-flex size-11 items-center justify-center rounded-full text-ad-m transition-colors duration-150 hover:bg-ad-red/8 hover:text-ad-red disabled:cursor-not-allowed disabled:text-ad-in disabled:hover:bg-transparent"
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
        <div className="rounded-[18px] bg-ad-s2 px-6 py-10 text-center text-ad-m">
          Chưa có đợt nào. Khoá không có đợt đang tuyển sẽ không hiện đếm ngược trên site.
        </div>
      )}
      {cohorts.length && !current ? (
        <p className="text-sm text-ad-m">Không có đợt nào khai giảng sau hôm nay: site không hiện đợt đang tuyển và không đếm ngược.</p>
      ) : null}
      {Object.keys(referenced).length ? (
        <p className="text-sm text-ad-m">Đợt có Nhật ký lớp học hoặc Cảm nhận học viên trỏ tới thì không xoá được (nút xoá mờ).</p>
      ) : null}
      {error ? (
        <p role="alert" className="text-sm font-medium text-ad-red">
          {error}
        </p>
      ) : null}
      <Button
        type="button"
        variant="soft"
        onClick={() => onChange([...cohorts, emptyCohort(crypto.randomUUID())])}
      >
        <Plus aria-hidden />
        Thêm đợt
      </Button>
    </div>
  )
}
