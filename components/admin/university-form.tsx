"use client"

import { Input } from "@/lib/admin-kit/ui/input"
import { Textarea } from "@/lib/admin-kit/ui/textarea"
import type { EditState } from "@/lib/admin/edit-state"
import {
  EMPTY_UNIVERSITY,
  UNIVERSITY_FIELDS,
  type UniversityData,
  universityPublishSchema,
} from "@/lib/admin/entities/university-schema"
import { ADMIN_SECTIONS } from "@/lib/admin/paths"

import { EntityEditor } from "./entity-editor"
import { Field, FormCard } from "./form-field"
import { SlugField } from "./slug-field"

/** Trang sửa Trường (University): một tab Thông tin chung. */
export function UniversityForm({ state, isNew }: { state: EditState<UniversityData>; isNew: boolean }) {
  return (
    <EntityEditor<UniversityData>
      type="university"
      state={state}
      isNew={isNew}
      empty={EMPTY_UNIVERSITY}
      publishSchema={universityPublishSchema}
      fieldLabels={UNIVERSITY_FIELDS}
      section={{ label: "Trường", href: ADMIN_SECTIONS.universities }}
      title={(values) => values.fullName}
      untitled="Trường mới"
      // Chưa trang nào của site hiện Trường (chỉ Trợ lý tư vấn AI đọc) — docs/admin.md → Xem trước.
      preview={{ unavailable: "Chưa có trang nào của site hiện Trường, nên chưa có gì để xem trước. Lịch sử và Khôi phục vẫn dùng được." }}
      danger={{
        label: "Xoá trường",
        consequence: (published) =>
          published
            ? "Trường biến khỏi dữ liệu khoá học. Chỉ xoá được khi không còn khoá nào của trường này."
            : "Nháp của trường này bị xoá. Trường chưa từng lên site.",
        inUse: (count) => `Không xoá được: còn ${count} khoá của trường này. Chuyển các khoá sang trường khác trước.`,
        deleted: "Đã xoá trường.",
      }}
      tabs={({ values, setValue, errors, published }) => [
        {
          id: "chung",
          label: "Thông tin chung",
          fields: ["fullName", "shortName", "slug"],
          content: (
            <FormCard>
              <Field
                name="fullName"
                label={UNIVERSITY_FIELDS.fullName}
                error={errors.fullName}
                hint="Tên chính thức trên chứng chỉ. Trợ lý tư vấn AI dùng tên này khi trả lời khách."
              >
                {(control) => <Input {...control} value={values.fullName} onChange={(e) => setValue("fullName", e.target.value)} />}
              </Field>
              <Field
                name="shortName"
                label={UNIVERSITY_FIELDS.shortName}
                error={errors.shortName}
                hint="Tên gọn chia dòng sẵn (tối đa 3 dòng): xuống dòng ở đâu thì chỗ hiển thị ngắt dòng ở đó."
              >
                {(control) => (
                  <Textarea {...control} rows={2} value={values.shortName} onChange={(e) => setValue("shortName", e.target.value)} />
                )}
              </Field>
              <SlugField
                value={values.slug}
                onChange={(slug) => setValue("slug", slug)}
                source={values.fullName}
                locked={published !== null}
                error={errors.slug}
              />
            </FormCard>
          ),
        },
      ]}
    />
  )
}
