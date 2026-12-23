"use client"

import { Select } from "@/lib/admin-kit/ui/select"
import { Input } from "@/lib/admin-kit/ui/input"
import { MarkdownEditor } from "@/lib/admin-kit/ui/markdown-editor"
import type { EditState } from "@/lib/admin/edit-state"
import type { CourseCohortOptions } from "@/lib/admin/entities/journal"
import { EMPTY_JOURNAL, JOURNAL_FIELDS, type JournalData, journalPublishSchema, MAX_JOURNAL_PHOTOS } from "@/lib/admin/entities/journal-schema"
import { formatAdminDate } from "@/lib/admin/format"
import { ADMIN_SECTIONS } from "@/lib/admin/paths"
import { journalPath } from "@/lib/class-journal"
import { JOURNAL_TYPES } from "@/lib/db/journal-entities"

import { CourseCohortFields } from "./course-cohort-fields"
import { EntityEditor } from "./entity-editor"
import { Field, FormCard } from "./form-field"
import { LiveTile } from "./live-tile"
import { PhotoAlbumField } from "./photo-album-field"
import { SlugField } from "./slug-field"

/**
 * Trang sửa Nhật ký lớp học (#167): Thông tin chung (khoá → đợt của khoá đó) · Nội dung (Markdown) · Bộ ảnh (kéo
 * thả thứ tự, alt từng ảnh) · Lịch sử. Xem trước mở `/lop-hoc-thuc-te/<slug>`. Gỡ xuống thay cho xoá (D18, #197):
 * đổi trạng thái trên form, Xuất bản mới rời site; nhật ký chưa từng lên site thì xoá được nháp. Đổi đường dẫn
 * sau khi đã lên site → link cũ tự chuyển sang link mới (#165).
 */
export function JournalForm({
  state,
  isNew,
  options,
  liveImage,
}: {
  state: EditState<JournalData>
  isNew: boolean
  options: CourseCohortOptions
  /** Ảnh đầu bộ ảnh của bản đang trên site (URL), rỗng khi chưa có. */
  liveImage: string
}) {
  return (
    <EntityEditor<JournalData>
      type="journal"
      state={state}
      isNew={isNew}
      empty={EMPTY_JOURNAL}
      publishSchema={journalPublishSchema}
      fieldLabels={JOURNAL_FIELDS}
      section={{ label: "Nhật ký lớp học", href: ADMIN_SECTIONS.journal }}
      title={(values) => values.title}
      untitled="Nhật ký mới"
      live={({ published, dirty, badge }) =>
        // Nhật ký Gỡ xuống không còn trang nào: khách không thấy gì để hiện ở đây.
        published?.status === "dang_hien" ? (
          <LiveTile
            image={liveImage}
            title={published.title}
            meta={`${published.type} · ${formatAdminDate(published.date)} · ${published.photos.length} ảnh`}
            differs={dirty || badge === "changed"}
            href={journalPath(published.slug)}
          />
        ) : null
      }
      preview={{ path: (values) => (values.status === "go_xuong" ? "/lop-hoc-thuc-te" : journalPath(values.slug || state.published?.slug || "")) }}
      badge={(form) => (form.badge === "published" && form.values.status === "go_xuong" ? "unpublished" : null)}
      danger={
        state.published
          ? undefined
          : {
              label: "Xoá nhật ký",
              consequence: () => "Nháp của nhật ký này bị xoá. Nhật ký chưa từng lên site.",
              inUse: (count) => `Không xoá được: ${count} mục đang trỏ tới nhật ký này.`,
              deleted: "Đã xoá nhật ký.",
            }
      }
      dangerActions={({ values, setValue, published }) =>
        published
          ? [
              values.status === "dang_hien"
                ? {
                    label: "Gỡ xuống",
                    consequence:
                      "Sau khi Xuất bản, nhật ký rời trang Lớp học thực tế, “Lớp học gần đây” ở trang chủ và sitemap; link của nhật ký báo không tìm thấy. Nội dung và bộ ảnh vẫn ở đây, hiện lại được bất cứ lúc nào.",
                    pendingLabel: "Đang đổi…",
                    run: async () => {
                      setValue("status", "go_xuong")
                      return { ok: true }
                    },
                  }
                : {
                    label: "Hiện lại trên site",
                    consequence: "Sau khi Xuất bản, nhật ký trở lại trang Lớp học thực tế, trang chủ và sitemap ở đúng link cũ.",
                    pendingLabel: "Đang đổi…",
                    run: async () => {
                      setValue("status", "dang_hien")
                      return { ok: true }
                    },
                  },
            ]
          : []
      }
      tabs={({ values, setValue, errors, published }) => [
        {
          id: "chung",
          label: "Thông tin chung",
          fields: ["title", "slug", "type", "courseId", "cohortId", "date", "place", "mode", "students", "certificate", "status"],
          content: (
            <div className="space-y-4">
              {values.status === "go_xuong" ? (
                <p role="status" className="rounded-[18px] bg-ad-s px-5 py-4 font-medium text-ad-red">
                  {published?.status === "go_xuong"
                    ? "Nhật ký đang Gỡ xuống: khách không thấy nhật ký ở đâu trên site. Bấm “Hiện lại trên site” ở Vùng nguy hiểm rồi Xuất bản để đưa nhật ký trở lại."
                    : "Nhật ký sẽ rời site khi bạn bấm Xuất bản. Khách vẫn thấy nhật ký cho tới lúc đó."}
                </p>
              ) : null}
              <FormCard>
                <Field name="title" label={JOURNAL_FIELDS.title} error={errors.title} hint="Tiêu đề bài trên site, ví dụ “Bế giảng lớp Văn thư – Lưu trữ khoá 37 tại TP.HCM”.">
                  {(control) => <Input {...control} value={values.title} onChange={(e) => setValue("title", e.target.value)} />}
                </Field>
                <SlugField value={values.slug} onChange={(slug) => setValue("slug", slug)} source={values.title} redirect={{ published: published?.slug ?? null, path: journalPath }} error={errors.slug} />
                <div className="grid gap-6 sm:grid-cols-2">
                  <Field name="type" label={JOURNAL_FIELDS.type} error={errors.type}>
                    {(control) => (
                      <Select {...control} value={values.type} onChange={(e) => setValue("type", e.target.value as JournalData["type"])}>
                        <option value="">Chọn loại…</option>
                        {JOURNAL_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </Select>
                    )}
                  </Field>
                  <Field name="date" label={JOURNAL_FIELDS.date} error={errors.date} hint="Bảng tin xếp nhật ký theo ngày này, mới nhất trước.">
                    {(control) => <Input {...control} type="date" value={values.date} onChange={(e) => setValue("date", e.target.value)} />}
                  </Field>
                </div>
                <CourseCohortFields
                  options={options}
                  courseId={values.courseId}
                  cohortId={values.cohortId}
                  labels={{ courseId: JOURNAL_FIELDS.courseId, cohortId: JOURNAL_FIELDS.cohortId }}
                  errors={{ courseId: errors.courseId, cohortId: errors.cohortId }}
                  onChange={(next) => {
                    setValue("courseId", next.courseId)
                    setValue("cohortId", next.cohortId)
                  }}
                />
                <div className="grid gap-6 sm:grid-cols-2">
                  <Field name="place" label={JOURNAL_FIELDS.place} error={errors.place}>
                    {(control) => <Input {...control} value={values.place} onChange={(e) => setValue("place", e.target.value)} />}
                  </Field>
                  <Field name="mode" label={JOURNAL_FIELDS.mode} error={errors.mode} hint="Có chữ “trực tuyến” thì Google hiểu là sự kiện trực tuyến.">
                    {(control) => <Input {...control} value={values.mode} onChange={(e) => setValue("mode", e.target.value)} />}
                  </Field>
                </div>
                <div className="grid gap-6 sm:grid-cols-2">
                  <Field name="students" label={JOURNAL_FIELDS.students} error={errors.students}>
                    {(control) => (
                      <Input
                        {...control}
                        type="number"
                        min={0}
                        inputMode="numeric"
                        value={Number.isFinite(values.students) ? values.students : ""}
                        onChange={(e) => setValue("students", e.target.value === "" ? 0 : Math.max(0, Math.trunc(Number(e.target.value))))}
                      />
                    )}
                  </Field>
                  <Field name="certificate" label={JOURNAL_FIELDS.certificate} error={errors.certificate} hint="Trường cấp chứng chỉ, ví dụ Trường ĐH KHXH&NV, ĐHQG-HCM.">
                    {(control) => <Input {...control} value={values.certificate} onChange={(e) => setValue("certificate", e.target.value)} />}
                  </Field>
                </div>
              </FormCard>
            </div>
          ),
        },
        {
          id: "noi-dung",
          label: "Nội dung",
          fields: ["body"],
          content: (
            <FormCard>
              <Field name="body" label={JOURNAL_FIELDS.body} error={errors.body} hint="Đoạn đầu tiên là mô tả khi chia sẻ link và khi Google hiện sự kiện.">
                {(control) => <MarkdownEditor {...control} label={JOURNAL_FIELDS.body} value={values.body} onChange={(markdown) => setValue("body", markdown)} />}
              </Field>
            </FormCard>
          ),
        },
        {
          id: "anh",
          label: "Bộ ảnh",
          count: values.photos.length,
          fields: ["photos"],
          content: (
            <FormCard>
              <PhotoAlbumField value={values.photos} onChange={(photos) => setValue("photos", photos)} errors={errors} max={MAX_JOURNAL_PHOTOS} />
            </FormCard>
          ),
        },
      ]}
    />
  )
}
