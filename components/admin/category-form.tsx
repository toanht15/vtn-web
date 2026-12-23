"use client"

import { Input } from "@/lib/admin-kit/ui/input"
import { Textarea } from "@/lib/admin-kit/ui/textarea"
import type { EditState } from "@/lib/admin/edit-state"
import {
  CATEGORY_FIELDS,
  type CategoryData,
  categoryPublishSchema,
  EMPTY_CATEGORY,
} from "@/lib/admin/entities/category-schema"
import { ADMIN_SECTIONS } from "@/lib/admin/paths"

import { EntityEditor } from "./entity-editor"
import { CheckboxField, Field, FormCard } from "./form-field"
import { SlugField } from "./slug-field"

/** Danh mục hiện trên thanh danh mục của trang Khoá học (cũng có ở trang chủ). */
const CATEGORY_PREVIEW_PATH = "/khoa-hoc"

/** Trang sửa Danh mục (Category): tab Thông tin chung (tên, đường dẫn) · Thanh danh mục (tên ngắn, hiện/ẩn). */
export function CategoryForm({ state, isNew }: { state: EditState<CategoryData>; isNew: boolean }) {
  return (
    <EntityEditor<CategoryData>
      type="category"
      state={state}
      isNew={isNew}
      empty={EMPTY_CATEGORY}
      publishSchema={categoryPublishSchema}
      fieldLabels={CATEGORY_FIELDS}
      section={{ label: "Danh mục", href: ADMIN_SECTIONS.categories }}
      title={(values) => values.label}
      untitled="Danh mục mới"
      preview={{ path: () => CATEGORY_PREVIEW_PATH }}
      danger={{
        label: "Xoá danh mục",
        consequence: (published) =>
          published
            ? "Danh mục biến khỏi site và khỏi Trang quản trị. Chỉ xoá được khi không còn khoá nào thuộc danh mục."
            : "Nháp của danh mục này bị xoá. Danh mục chưa từng lên site.",
        inUse: (count) => `Không xoá được: còn ${count} khoá thuộc danh mục này. Chuyển các khoá sang danh mục khác trước.`,
        deleted: "Đã xoá danh mục.",
      }}
      tabs={({ values, setValue, errors, published }) => [
        {
          id: "chung",
          label: "Thông tin chung",
          fields: ["label", "slug"],
          content: (
            <FormCard>
              <Field name="label" label={CATEGORY_FIELDS.label} error={errors.label} hint="Tên đầy đủ, hiện ở trang khoá học và khi khách tìm khoá.">
                {(control) => <Input {...control} value={values.label} onChange={(e) => setValue("label", e.target.value)} />}
              </Field>
              <SlugField
                value={values.slug}
                onChange={(slug) => setValue("slug", slug)}
                source={values.label}
                locked={published !== null}
                error={errors.slug}
              />
            </FormCard>
          ),
        },
        {
          id: "thanh-danh-muc",
          label: "Thanh danh mục",
          fields: ["shortLabel", "listed"],
          content: (
            <FormCard>
              <Field
                name="shortLabel"
                label={CATEGORY_FIELDS.shortLabel}
                error={errors.shortLabel}
                hint="Xuống dòng ở đâu thì nút trên thanh danh mục ngắt dòng ở đó (tối đa 3 dòng). Bỏ trống thì dùng Tên danh mục."
              >
                {(control) => (
                  <Textarea {...control} rows={3} value={values.shortLabel} onChange={(e) => setValue("shortLabel", e.target.value)} />
                )}
              </Field>
              <CheckboxField
                name="listed"
                label={CATEGORY_FIELDS.listed}
                hint="Bỏ chọn thì danh mục ẩn khỏi thanh danh mục ở trang chủ và trang Khoá học; khoá thuộc danh mục vẫn tìm được qua Ô tìm kiếm."
                checked={values.listed}
                onChange={(listed) => setValue("listed", listed)}
                error={errors.listed}
              />
            </FormCard>
          ),
        },
      ]}
    />
  )
}
