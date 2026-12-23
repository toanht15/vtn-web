"use client"

import { Select } from "@/lib/admin-kit/ui/select"
import { Input } from "@/lib/admin-kit/ui/input"
import { Textarea } from "@/lib/admin-kit/ui/textarea"
import { MarkdownEditor } from "@/lib/admin-kit/ui/markdown-editor"
import { currentCohortLabel } from "@/lib/admin/course-cohort-label"
import type { EditState } from "@/lib/admin/edit-state"
import type { CourseFormOptions } from "@/lib/admin/entities/course"
import { COURSE_FIELDS, type CourseData, coursePublishSchema, EMPTY_COURSE } from "@/lib/admin/entities/course-schema"
import { mediaPreset } from "@/lib/admin/media-presets"
import { ADMIN_SECTIONS } from "@/lib/admin/paths"
import { courseDisplayTitle, coursePath } from "@/lib/course-catalog"

import { CohortTable } from "./cohort-table"
import { EntityEditor } from "./entity-editor"
import { CheckboxField, Field, FormCard } from "./form-field"
import { LiveTile } from "./live-tile"
import { MediaField } from "./media-field"
import { SlugField } from "./slug-field"

/**
 * Trang sửa Khoá học (#164): Thông tin chung · Giới thiệu & chương trình (Markdown) · Đợt · Ảnh · Lịch sử.
 * Ngừng tuyển thay cho xoá (D18): đổi trạng thái trên form, Xuất bản mới rời site. Xoá chỉ được khi không còn
 * Nhật ký lớp học / Cảm nhận học viên nào trỏ tới.
 */
export function CourseForm({
  state,
  isNew,
  options,
  referencedCohorts,
  today,
  liveImage,
}: {
  state: EditState<CourseData>
  isNew: boolean
  options: CourseFormOptions
  /** id đợt → nơi đang trỏ tới. */
  referencedCohorts: Record<string, string[]>
  /** Hôm nay theo giờ Việt Nam (quy tắc Đợt đang tuyển). */
  today: string
  /** Ảnh của bản đang trên site (URL), rỗng khi chưa có. */
  liveImage: string
}) {
  return (
    <EntityEditor<CourseData>
      type="course"
      state={state}
      isNew={isNew}
      empty={EMPTY_COURSE}
      publishSchema={coursePublishSchema}
      fieldLabels={COURSE_FIELDS}
      section={{ label: "Khoá học", href: ADMIN_SECTIONS.courses }}
      title={(values) => values.title}
      untitled="Khoá học mới"
      live={({ published, dirty, badge }) => {
        if (!published) return null
        const current = currentCohortLabel(published.cohorts, today)
        const stopped = published.status === "ngung_tuyen"
        return (
          <LiveTile
            image={liveImage}
            title={courseDisplayTitle(published, today)}
            // Hết hạn đăng ký thì `detail` và `short` trùng nhau: chỉ ghi một lần.
            meta={stopped ? "Ngừng tuyển" : current ? [...new Set([current.code, current.detail, current.short])].join(" · ") : "Chưa có đợt đang tuyển"}
            urgent={!stopped && current?.urgent}
            differs={dirty || badge === "changed"}
            href={coursePath(published.slug)}
          />
        )
      }}
      preview={{ path: (values) => coursePath(values.slug || state.published?.slug || "") }}
      badge={(form) => (form.badge === "published" && form.values.status === "ngung_tuyen" ? "stopped" : null)}
      danger={{
        label: "Xoá khoá học",
        consequence: (published) =>
          published
            ? "Khoá và mọi đợt biến khỏi site và Trang quản trị, link cũ báo không tìm thấy. Chỉ xoá được khi không có Nhật ký lớp học hay Cảm nhận học viên nào trỏ tới; khoá đã có học viên thì dùng Ngừng tuyển."
            : "Nháp của khoá này bị xoá. Khoá chưa từng lên site.",
        inUse: (count) => `Không xoá được: ${count} mục đang trỏ tới khoá này. Dùng Ngừng tuyển thay cho xoá.`,
        deleted: "Đã xoá khoá học.",
      }}
      dangerActions={({ values, setValue, published }) =>
        published
          ? [
              values.status === "dang_tuyen"
                ? {
                    label: "Ngừng tuyển",
                    consequence:
                      "Sau khi Xuất bản, khoá rời thanh danh mục, Ô tìm kiếm, sitemap và Trợ lý tư vấn AI. Trang của khoá vẫn mở được, ghi “đã ngừng tuyển” kèm nút tư vấn. Nhật ký lớp học cũ giữ nguyên.",
                    pendingLabel: "Đang đổi…",
                    run: async () => {
                      setValue("status", "ngung_tuyen")
                      setValue("featured", false)
                      return { ok: true }
                    },
                  }
                : {
                    label: "Tuyển lại",
                    consequence: "Sau khi Xuất bản, khoá trở lại thanh danh mục, Ô tìm kiếm, sitemap và Trợ lý tư vấn AI.",
                    pendingLabel: "Đang đổi…",
                    run: async () => {
                      setValue("status", "dang_tuyen")
                      return { ok: true }
                    },
                  },
            ]
          : []
      }
      tabs={({ values, setValue, errors, published }) => {
        const featured = values.categoryId ? options.featured[values.categoryId] : undefined
        const otherFeatured = featured && featured.id !== state.id ? featured : null
        const stopped = values.status === "ngung_tuyen"
        return [
          {
            id: "chung",
            label: "Thông tin chung",
            fields: ["title", "slug", "categoryId", "universityId", "featured", "summary", "audience", "certificate", "status"],
            content: (
              <div className="space-y-4">
                {stopped ? (
                  <p role="status" className="rounded-[18px] bg-ad-s px-5 py-4 font-medium text-ad-red">
                    {published?.status === "ngung_tuyen"
                      ? "Khoá đang Ngừng tuyển: không hiện ở danh mục, tìm kiếm, sitemap và Trợ lý. Bấm “Tuyển lại” ở Vùng nguy hiểm rồi Xuất bản để mở lại."
                      : "Khoá sẽ Ngừng tuyển khi bạn bấm Xuất bản. Khách vẫn thấy khoá cho tới lúc đó."}
                  </p>
                ) : null}
                <FormCard>
                  <Field name="title" label={COURSE_FIELDS.title} error={errors.title} hint="Tên khoá trên site. Site tự thêm số đợt đang tuyển, vd “(Khóa 39)”.">
                    {(control) => <Input {...control} value={values.title} onChange={(e) => setValue("title", e.target.value)} />}
                  </Field>
                  <SlugField value={values.slug} onChange={(slug) => setValue("slug", slug)} source={values.title} redirect={{ published: published?.slug ?? null, path: coursePath }} error={errors.slug} />
                  <div className="grid gap-6 sm:grid-cols-2">
                    <Field name="categoryId" label={COURSE_FIELDS.categoryId} error={errors.categoryId}>
                      {(control) => (
                        <Select {...control} value={values.categoryId} onChange={(e) => setValue("categoryId", e.target.value)}>
                          <option value="">Chọn danh mục…</option>
                          {options.categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.label}
                            </option>
                          ))}
                        </Select>
                      )}
                    </Field>
                    <Field name="universityId" label={COURSE_FIELDS.universityId} error={errors.universityId} hint="Trường cấp chứng chỉ.">
                      {(control) => (
                        <Select {...control} value={values.universityId} onChange={(e) => setValue("universityId", e.target.value)}>
                          <option value="">Chọn trường…</option>
                          {options.universities.map((u) => (
                            <option key={u.id} value={u.id}>
                              {u.label}
                            </option>
                          ))}
                        </Select>
                      )}
                    </Field>
                  </div>
                  {stopped ? null : (
                    <CheckboxField
                      name="featured"
                      label="Khoá đại diện của danh mục"
                      hint={
                        otherFeatured
                          ? `Hiện đầu tiên khi khách bấm danh mục. Chọn khoá này sẽ bỏ chọn khoá đại diện hiện tại (“${otherFeatured.title}”) khi Xuất bản.`
                          : "Hiện đầu tiên khi khách bấm danh mục. Mỗi danh mục một khoá đại diện; chưa chọn thì site dùng khoá đầu tiên."
                      }
                      checked={values.featured}
                      onChange={(checked) => setValue("featured", checked)}
                      error={errors.featured}
                    />
                  )}
                  <Field name="summary" label={COURSE_FIELDS.summary} error={errors.summary} hint="Một hai câu dưới tên khoá, cũng là mô tả khi chia sẻ link và khi khách tìm khoá.">
                    {(control) => <Textarea {...control} rows={3} value={values.summary} onChange={(e) => setValue("summary", e.target.value)} />}
                  </Field>
                  <Field name="audience" label={COURSE_FIELDS.audience} error={errors.audience}>
                    {(control) => <Textarea {...control} rows={3} value={values.audience} onChange={(e) => setValue("audience", e.target.value)} />}
                  </Field>
                  <Field name="certificate" label={COURSE_FIELDS.certificate} error={errors.certificate} hint="Ghi đúng tên chứng chỉ học viên nhận được.">
                    {(control) => <Textarea {...control} rows={2} value={values.certificate} onChange={(e) => setValue("certificate", e.target.value)} />}
                  </Field>
                </FormCard>
              </div>
            ),
          },
          {
            id: "noi-dung",
            label: "Giới thiệu & chương trình",
            fields: ["instructors", "info", "syllabus"],
            content: (
              <FormCard>
                {(["info", "syllabus", "instructors"] as const).map((key) => (
                  <Field
                    key={key}
                    name={key}
                    label={COURSE_FIELDS[key]}
                    error={errors[key]}
                    hint={
                      key === "info"
                        ? "Hình thức học, học phí… Hiện ở phần “Thông tin khoá học”."
                        : key === "syllabus"
                          ? "Hiện ở phần “Chương trình giảng dạy”."
                          : "Danh sách giảng viên."
                    }
                  >
                    {(control) => (
                      <MarkdownEditor {...control} label={COURSE_FIELDS[key]} value={values[key]} onChange={(markdown) => setValue(key, markdown)} />
                    )}
                  </Field>
                ))}
              </FormCard>
            ),
          },
          {
            id: "dot",
            label: "Đợt",
            count: values.cohorts.length,
            fields: ["cohorts"],
            content: (
              <FormCard>
                <CohortTable
                  cohorts={values.cohorts}
                  onChange={(cohorts) => setValue("cohorts", cohorts)}
                  today={today}
                  referenced={referencedCohorts}
                  error={errors.cohorts}
                  showIssues={"cohorts" in errors}
                />
              </FormCard>
            ),
          },
          {
            id: "anh",
            label: "Ảnh",
            fields: ["image", "imagePath"],
            content: (
              <FormCard>
                <MediaField
                  name="image"
                  label={COURSE_FIELDS.image}
                  value={values.image}
                  onChange={(image) => setValue("image", image)}
                  expected={mediaPreset("anh-bai-viet")!}
                  hint="Hiện đầu trang khoá và trên thẻ khoá ở trang Khoá học (cắt vừa khung). Mô tả ảnh (alt) bắt buộc."
                  error={errors.image}
                />
                {!values.image && values.imagePath ? (
                  <div className="space-y-2">
                    <p className="font-bold">Ảnh đang dùng (có sẵn từ bản dựng site)</p>
                    {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh trong public/, chỉ để xem */}
                    <img src={values.imagePath} alt="" width={320} height={200} className="aspect-8/5 w-80 rounded-2xl object-cover object-[50%_24%]" />
                    <p className="text-sm text-ad-m">
                      Site dùng ảnh này, alt là tên khoá. Chọn ảnh từ Thư viện ảnh để thay; khi đó ảnh này không dùng nữa.
                    </p>
                  </div>
                ) : null}
              </FormCard>
            ),
          },
        ]
      }}
    />
  )
}
