"use client"

import { Plus } from "lucide-react"

import { Button } from "@/lib/admin-kit/ui/button"
import { Input } from "@/lib/admin-kit/ui/input"
import { Textarea } from "@/lib/admin-kit/ui/textarea"
import type { EditState } from "@/lib/admin/edit-state"
import { ADMIN_SECTIONS } from "@/lib/admin/paths"
import {
  COMPANY_INFO_FIELDS,
  type CompanyInfoData,
  companyInfoPublishSchema,
  type FaqData,
  FAQS_FIELDS,
  type FaqsData,
  faqsPublishSchema,
  MAX_FAQS,
  newFaq,
  SETTINGS_SECTIONS,
  SOCIAL_LINKS_FIELDS,
  type SocialLinksData,
  socialLinksPublishSchema,
} from "@/lib/admin/entities/site-settings-schema"
import { SOCIAL_NETWORKS, socialNetworkInfo } from "@/lib/db/settings-entities"

import { EntityEditor } from "./entity-editor"
import { CheckboxField, Field, FormCard } from "./form-field"
import { LiveTile } from "./live-tile"
import { moved, SubListAdd, SubListEmpty, SubListItem } from "./sub-list"

// Ba mục của Cài đặt site (#169; Huy hiệu đối tác ẩn từ #198, form cũ còn trong lịch sử git). Mỗi mục một trang sửa với Nháp / Xuất bản / Xem trước / Lịch sử của
// `EntityEditor`; danh sách cố định nên không có Thêm / Xoá mục, không có Vùng nguy hiểm.

const SECTION = { label: "Cài đặt site", href: ADMIN_SECTIONS.settings }

// ── Thông tin công ty ────────────────────────────────────────────────────

/** Thông tin công ty: hotline, email, Zalo, địa chỉ, pháp nhân — footer mọi trang, trang Liên hệ, khoá học, bài viết, Trợ lý AI. */
export function CompanyInfoForm({ state }: { state: EditState<CompanyInfoData> }) {
  const F = COMPANY_INFO_FIELDS
  return (
    <EntityEditor<CompanyInfoData>
      type="company-info"
      state={state}
      isNew={false}
      empty={state.published!}
      publishSchema={companyInfoPublishSchema}
      fieldLabels={F}
      section={SECTION}
      title={() => SETTINGS_SECTIONS.company.label}
      untitled={SETTINGS_SECTIONS.company.label}
      preview={{ path: () => "/lien-he" }}
      tabs={({ values, setValue, errors }) => {
        const text = (field: keyof CompanyInfoData, hint: string, props: { type?: string; placeholder?: string } = {}) => (
          <Field name={field} label={F[field]} error={errors[field]} hint={hint}>
            {(control) => <Input {...control} {...props} value={values[field]} onChange={(e) => setValue(field, e.target.value)} />}
          </Field>
        )
        return [
          {
            id: "lien-he",
            label: "Liên hệ",
            fields: ["hotline", "email", "zaloUrl", "partnerPhone", "partnerEmail"],
            content: (
              <FormCard>
                {text("hotline", "Hiện ở footer mọi trang, trang Liên hệ, trang khoá học, bài viết. Khách bấm vào là gọi.", {
                  type: "tel",
                  placeholder: "038.260.2840",
                })}
                {text("email", "Hiện ở footer mọi trang.", { type: "email" })}
                {text(
                  "zaloUrl",
                  "Khách gửi form Gọi lại trên điện thoại thì tự mở link này để nhắn Zalo với tư vấn viên.",
                  { placeholder: "https://zalo.me/0382602840" },
                )}
                <div className="grid gap-6 sm:grid-cols-2">
                  {text("partnerPhone", "Footer (Hợp tác tuyển sinh) và trang Giới thiệu.", { type: "tel" })}
                  {text("partnerEmail", "Footer (Hợp tác tuyển sinh) và trang Giới thiệu.", { type: "email" })}
                </div>
              </FormCard>
            ),
          },
          {
            id: "cong-ty",
            label: "Công ty và địa chỉ",
            fields: ["name", "address", "website", "headOffice", "officeAddress"],
            content: (
              <FormCard>
                {text("name", "Hiện trong phần “Mọi thông tin liên hệ” ở trang khoá học, bài viết và dữ liệu cho Google.")}
                {text("address", "Hiện cùng tên công ty ở trang khoá học, bài viết.")}
                {text("website", "Ghi đủ https://…")}
                {text("headOffice", "Footer (Thông tin doanh nghiệp) và trang Liên hệ — bản đồ trang Liên hệ tìm theo địa chỉ này.")}
                <Field
                  name="officeAddress"
                  label={F.officeAddress}
                  error={errors.officeAddress}
                  hint="Footer và trang Liên hệ. Xuống dòng ở đâu thì footer ngắt dòng ở đó (tối đa 4 dòng); trang Liên hệ nối thành một dòng."
                >
                  {(control) => (
                    <Textarea {...control} rows={3} value={values.officeAddress} onChange={(e) => setValue("officeAddress", e.target.value)} />
                  )}
                </Field>
              </FormCard>
            ),
          },
          {
            id: "phap-nhan",
            label: "Pháp nhân",
            fields: ["legalName", "taxCode", "brandName"],
            content: (
              <FormCard>
                {text("legalName", "Footer mọi trang, dòng đầu của phần Thông tin doanh nghiệp. Ghi đúng như giấy đăng ký kinh doanh.", {
                  placeholder: "Công ty TNHH Giáo dục Việt Tinh Nguyên",
                })}
                <div className="grid gap-6 sm:grid-cols-2">
                  {text("taxCode", "Footer (Thông tin doanh nghiệp). 10 chữ số; chi nhánh thêm -001…", { placeholder: "0318813550" })}
                  {text("brandName", "Footer: dòng Tên thương hiệu và © Copyright.", { placeholder: "Việt Tinh Nguyên" })}
                </div>
              </FormCard>
            ),
          },
        ]
      }}
    />
  )
}

// ── Mạng xã hội ──────────────────────────────────────────────────────────

/** Icon mạng xã hội ở footer, trang Liên hệ, trang Giới thiệu. */
export function SocialLinksForm({ state }: { state: EditState<SocialLinksData> }) {
  return (
    <EntityEditor<SocialLinksData>
      type="social-links"
      state={state}
      isNew={false}
      empty={{ links: [] }}
      publishSchema={socialLinksPublishSchema}
      fieldLabels={SOCIAL_LINKS_FIELDS}
      section={SECTION}
      title={() => SETTINGS_SECTIONS.social.label}
      untitled={SETTINGS_SECTIONS.social.label}
      preview={{ path: () => "/lien-he" }}
      tabs={({ values, setValue, errors }) => {
        const links = values.links
        const setLinks = (next: SocialLinksData["links"]) => setValue("links", next)
        const update = (index: number, patch: Partial<SocialLinksData["links"][number]>) =>
          setLinks(links.map((link, i) => (i === index ? { ...link, ...patch } : link)))
        const unused = SOCIAL_NETWORKS.filter((item) => !links.some((link) => link.network === item.network))
        return [
          {
            id: "mang-xa-hoi",
            label: "Mạng xã hội",
            count: links.length,
            fields: ["links"],
            content: (
              <div className="space-y-4">
                {links.length === 0 ? <SubListEmpty>Chưa có mạng xã hội nào. Footer sẽ không có icon mạng xã hội.</SubListEmpty> : null}
                {links.map((link, index) => {
                  const err = (field: string) => errors[`links.${index}.${field}`]
                  const info = socialNetworkInfo(link.network)
                  return (
                    <SubListItem
                      key={link.network}
                      name="Mạng"
                      heading={
                        <span className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={info?.icon} alt="" aria-hidden="true" className="size-9 rounded-xl bg-ad-icon p-1.5" />
                          {info?.name}
                        </span>
                      }
                      index={index}
                      count={links.length}
                      onMove={(delta) => setLinks(moved(links, index, delta))}
                      onRemove={() => setLinks(links.filter((_, i) => i !== index))}
                    >
                      <Field name={`links.${index}.href`} label="Link" error={err("href")} hint="Bỏ trống thì icon không hiện. Ghi đủ https://…">
                        {(control) => (
                          <Input {...control} value={link.href} placeholder="https://www.facebook.com/…" onChange={(e) => update(index, { href: e.target.value })} />
                        )}
                      </Field>
                      <Field
                        name={`links.${index}.label`}
                        label="Tên đọc cho trình đọc màn hình *"
                        error={err("label")}
                        hint="Icon không có chữ; trình đọc màn hình đọc câu này."
                      >
                        {(control) => <Input {...control} value={link.label} onChange={(e) => update(index, { label: e.target.value })} />}
                      </Field>
                      <CheckboxField
                        name={`links.${index}.isPlaceholder`}
                        label="Link tạm (chưa có trang mạng xã hội thật)"
                        hint="Icon vẫn hiện nhưng trỏ về một trang của site (ví dụ /) và mở ngay tại tab. Bỏ chọn khi đã có link thật."
                        checked={link.isPlaceholder}
                        error={err("isPlaceholder")}
                        onChange={(isPlaceholder) => update(index, { isPlaceholder })}
                      />
                    </SubListItem>
                  )
                })}
                {unused.length ? (
                  <div className="flex flex-wrap items-center gap-2.5">
                    {unused.map((item) => (
                      <Button
                        key={item.network}
                        type="button"
                        variant="soft"
                        onClick={() => setLinks([...links, { network: item.network, label: `${item.name} Việt Tinh Nguyên`, href: "", isPlaceholder: false }])}
                      >
                        <Plus aria-hidden />
                        Thêm {item.name}
                      </Button>
                    ))}
                  </div>
                ) : null}
                <p className="px-1.5 text-sm text-ad-m">Mỗi mạng một link. Mạng khác cần thêm icon vào site trước.</p>
              </div>
            ),
          },
        ]
      }}
    />
  )
}

// ── Câu hỏi thường gặp ───────────────────────────────────────────────────

/** FAQ ở trang Liên hệ, theo thứ tự trên form. */
export function FaqsForm({ state }: { state: EditState<FaqsData> }) {
  return (
    <EntityEditor<FaqsData>
      type="faqs"
      state={state}
      isNew={false}
      empty={{ items: [] }}
      publishSchema={faqsPublishSchema}
      fieldLabels={FAQS_FIELDS}
      section={SECTION}
      title={() => SETTINGS_SECTIONS.faq.label}
      untitled={SETTINGS_SECTIONS.faq.label}
      preview={{ path: () => "/lien-he" }}
      live={({ published, dirty, badge }) =>
        published ? (
          <LiveTile
            title="Câu hỏi thường gặp"
            meta={`${published.items.length} câu ở trang Liên hệ`}
            differs={dirty || badge === "changed"}
            href="/lien-he"
          />
        ) : null
      }
      tabs={({ values, setValue, errors }) => {
        const items = values.items
        const setItems = (next: FaqData[]) => setValue("items", next)
        const update = (index: number, patch: Partial<FaqData>) => setItems(items.map((item, i) => (i === index ? { ...item, ...patch } : item)))
        return [
          {
            id: "cau-hoi",
            label: "Câu hỏi",
            count: items.length,
            fields: ["items"],
            content: (
              <div className="space-y-4">
                {items.length === 0 ? <SubListEmpty>Chưa có câu hỏi nào. Trang Liên hệ sẽ có khung Câu hỏi thường gặp trống.</SubListEmpty> : null}
                {items.map((item, index) => {
                  const err = (field: string) => errors[`items.${index}.${field}`]
                  return (
                    <SubListItem
                      key={item.key}
                      name="Câu hỏi"
                      index={index}
                      count={items.length}
                      onMove={(delta) => setItems(moved(items, index, delta))}
                      onRemove={() => setItems(items.filter((_, i) => i !== index))}
                    >
                      <Field name={`items.${index}.question`} label="Câu hỏi *" error={err("question")}>
                        {(control) => <Input {...control} value={item.question} onChange={(e) => update(index, { question: e.target.value })} />}
                      </Field>
                      <Field
                        name={`items.${index}.answer`}
                        label="Câu trả lời *"
                        error={err("answer")}
                        hint="Chữ thường, không định dạng. Khách bấm câu hỏi thì câu trả lời mở ra."
                      >
                        {(control) => (
                          <Textarea {...control} rows={3} value={item.answer} onChange={(e) => update(index, { answer: e.target.value })} />
                        )}
                      </Field>
                    </SubListItem>
                  )
                })}
                <SubListAdd
                  label="Thêm câu hỏi"
                  disabled={items.length >= MAX_FAQS}
                  onClick={() => setItems([...items, newFaq()])}
                  hint={items.length >= MAX_FAQS ? `Tối đa ${MAX_FAQS} câu.` : "Câu hỏi hiện ở trang Liên hệ theo đúng thứ tự này."}
                />
              </div>
            ),
          },
        ]
      }}
    />
  )
}
