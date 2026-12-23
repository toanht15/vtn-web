"use client"

import { Input } from "@/lib/admin-kit/ui/input"
import { Textarea } from "@/lib/admin-kit/ui/textarea"
import type { EditState } from "@/lib/admin/edit-state"
import type { CourseCohortOptions } from "@/lib/admin/entities/journal"
import { EMPTY_REVIEW, REVIEW_FIELDS, type ReviewData, reviewLabel, reviewPublishSchema } from "@/lib/admin/entities/review-schema"
import { ADMIN_SECTIONS } from "@/lib/admin/paths"

import { CourseCohortFields } from "./course-cohort-fields"
import { EntityEditor } from "./entity-editor"
import { CheckboxField, Field, FormCard } from "./form-field"

/**
 * Trang sửa Cảm nhận học viên (#167). Chỉ đăng khi học viên đã đồng ý (CONTEXT.md): chưa tick thì Lưu nháp được,
 * Xuất bản bị chặn (schema + CHECK của DB). Xem trước mở tab Cảm nhận học viên của trang Lớp học thực tế.
 */
export function ReviewForm({ state, isNew, options }: { state: EditState<ReviewData>; isNew: boolean; options: CourseCohortOptions }) {
  return (
    <EntityEditor<ReviewData>
      type="review"
      state={state}
      isNew={isNew}
      empty={EMPTY_REVIEW}
      publishSchema={reviewPublishSchema}
      fieldLabels={REVIEW_FIELDS}
      section={{ label: "Cảm nhận học viên", href: ADMIN_SECTIONS.reviews }}
      title={(values) => (values.name.trim() ? reviewLabel(values) : "")}
      untitled="Cảm nhận mới"
      preview={{ path: () => "/lop-hoc-thuc-te?tab=reviews" }}
      danger={{
        label: "Xoá cảm nhận",
        consequence: (published) =>
          published
            ? "Cảm nhận biến khỏi trang Lớp học thực tế. Dùng khi học viên rút lại sự đồng ý."
            : "Nháp của cảm nhận này bị xoá. Cảm nhận chưa từng lên site.",
        inUse: (count) => `Không xoá được: ${count} mục đang trỏ tới cảm nhận này.`,
        deleted: "Đã xoá cảm nhận.",
      }}
      tabs={({ values, setValue, errors }) => [
        {
          id: "chung",
          label: "Thông tin chung",
          fields: ["name", "job", "courseId", "cohortId", "date", "text", "consent"],
          content: (
            <FormCard>
              <CheckboxField
                name="consent"
                label="Học viên đã đồng ý cho VTN đăng cảm nhận này"
                hint="Bắt buộc để Xuất bản. Chỉ tick khi đã có sự đồng ý của học viên (tin nhắn, email, phiếu khảo sát). Chưa tick thì vẫn Lưu nháp được."
                checked={values.consent}
                onChange={(checked) => setValue("consent", checked)}
                error={errors.consent}
              />
              <div className="grid gap-6 sm:grid-cols-2">
                <Field name="name" label={REVIEW_FIELDS.name} error={errors.name} hint="Chỉ ghi tên viết tắt, ví dụ “Chị N.T.H”, không ghi họ tên đầy đủ.">
                  {(control) => <Input {...control} value={values.name} onChange={(e) => setValue("name", e.target.value)} />}
                </Field>
                <Field name="job" label={REVIEW_FIELDS.job} error={errors.job}>
                  {(control) => <Input {...control} value={values.job} onChange={(e) => setValue("job", e.target.value)} />}
                </Field>
              </div>
              <CourseCohortFields
                options={options}
                courseId={values.courseId}
                cohortId={values.cohortId}
                labels={{ courseId: REVIEW_FIELDS.courseId, cohortId: REVIEW_FIELDS.cohortId }}
                errors={{ courseId: errors.courseId, cohortId: errors.cohortId }}
                onChange={(next) => {
                  setValue("courseId", next.courseId)
                  setValue("cohortId", next.cohortId)
                }}
              />
              <Field name="date" label={REVIEW_FIELDS.date} error={errors.date} hint="Ngày học viên gửi cảm nhận. Trang xếp cảm nhận mới nhất trước.">
                {(control) => <Input {...control} type="date" value={values.date} onChange={(e) => setValue("date", e.target.value)} className="sm:w-1/2" />}
              </Field>
              <Field name="text" label={REVIEW_FIELDS.text} error={errors.text} hint="Giữ nguyên lời học viên, chỉ sửa lỗi chính tả.">
                {(control) => <Textarea {...control} rows={5} value={values.text} onChange={(e) => setValue("text", e.target.value)} />}
              </Field>
            </FormCard>
          ),
        },
      ]}
    />
  )
}
