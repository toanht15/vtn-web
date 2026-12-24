"use client"

import { Input } from "@/lib/admin-kit/ui/input"
import { Textarea } from "@/lib/admin-kit/ui/textarea"
import { MarkdownEditor } from "@/lib/admin-kit/ui/markdown-editor"
import type { EditState } from "@/lib/admin/edit-state"
import {
  LEGAL_DOCUMENT_FIELDS,
  type LegalDocumentData,
  legalDocumentPublishSchema,
  PRIVACY_POLICY_SLUG,
} from "@/lib/admin/entities/legal-document-schema"
import { ADMIN_SECTIONS } from "@/lib/admin/paths"

import { EntityEditor } from "./entity-editor"
import { Field, FormCard } from "./form-field"
import { LiveTile } from "./live-tile"

/** `YYYY-MM-DD` → `dd/MM/yyyy`. */
const viDate = (iso: string) => iso.split("-").reverse().join("/")

/**
 * Trang sửa Chính sách bảo mật / Điều khoản sử dụng (#169, chỉ Quản trị viên): tiêu đề, tóm tắt, nội dung Markdown.
 * Ngày cập nhật không sửa tay: Xuất bản có đổi nội dung thì thành hôm nay — với Chính sách bảo mật đó là phiên bản
 * ghi kèm mỗi Lead.
 */
export function LegalDocumentForm({ state, updatedAt }: { state: EditState<LegalDocumentData>; updatedAt: string }) {
  const F = LEGAL_DOCUMENT_FIELDS
  const published = state.published!
  const privacy = published.slug === PRIVACY_POLICY_SLUG
  return (
    <EntityEditor<LegalDocumentData>
      type="legal-document"
      state={state}
      isNew={false}
      empty={published}
      publishSchema={legalDocumentPublishSchema}
      fieldLabels={F}
      section={{ label: "Cài đặt site", href: ADMIN_SECTIONS.settings }}
      title={(values) => values.title || published.title}
      untitled={published.title}
      preview={{ path: () => `/${published.slug}` }}
      live={(form) => (
        <LiveTile
          title={form.published?.title ?? published.title}
          meta={`Cập nhật ${viDate(updatedAt)}`}
          differs={form.dirty || form.badge === "changed"}
          href={`/${published.slug}`}
        />
      )}
      tabs={({ values, setValue, errors }) => [
        {
          id: "noi-dung",
          label: "Nội dung",
          fields: ["title", "summary", "body", "slug"],
          content: (
            <div className="space-y-4">
              <div role="note" className="rounded-[18px] bg-ad-soft px-5 py-4 text-sm text-ad-t">
                <p>
                  <strong>Ngày cập nhật trên site: {viDate(updatedAt)}.</strong> Xuất bản thay đổi tiêu đề, tóm tắt hoặc nội dung thì
                  ngày này tự thành hôm nay.
                </p>
                {privacy ? (
                  <p className="mt-1">
                    Ngày này là <strong>phiên bản Chính sách bảo mật</strong> lưu kèm mỗi Lead gửi sau đó (bằng chứng khách đã thấy bản
                    nào). Chỉ Xuất bản khi văn bản đã được duyệt.
                  </p>
                ) : null}
              </div>
              <FormCard>
                <Field name="title" label={F.title} error={errors.title} hint="Tiêu đề trang và tên link ở footer giữ nguyên chữ cũ.">
                  {(control) => <Input {...control} value={values.title} onChange={(e) => setValue("title", e.target.value)} />}
                </Field>
                <Field name="summary" label={F.summary} error={errors.summary} hint="Một câu — Google hiện câu này dưới tên trang.">
                  {(control) => <Textarea {...control} rows={2} value={values.summary} onChange={(e) => setValue("summary", e.target.value)} />}
                </Field>
                <Field name="body" label={F.body} error={errors.body}>
                  {(control) => (
                    <MarkdownEditor {...control} label={F.body} value={values.body} onChange={(markdown) => setValue("body", markdown)} minHeight={480} />
                  )}
                </Field>
                {errors.slug ? <p className="text-sm font-medium text-ad-red">{errors.slug}</p> : null}
              </FormCard>
            </div>
          ),
        },
      ]}
    />
  )
}
