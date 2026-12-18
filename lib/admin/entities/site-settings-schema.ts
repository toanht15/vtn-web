import { z } from "zod"

import { phoneDigits } from "@/lib/contact"
import {
  type CompanyInfoValues,
  type FaqsValues,
  type FaqValues,
  type PartnerBadgesValues,
  type PartnerBadgeValues,
  SETTINGS_SECTIONS,
  SOCIAL_NETWORKS,
  type SocialLinksValues,
  type SocialNetwork,
} from "@/lib/db/settings-entities"

import { draftText, linkText, multilineText, requiredText } from "./fields"

// Cài đặt site (#169) — phần dùng được ở client: schema zod của form và của Xuất bản, nhãn trường cho bốn mục
// Thông tin công ty, Mạng xã hội, Câu hỏi thường gặp, Huy hiệu đối tác. Đọc/ghi DB: ./site-settings.ts.

export { SETTINGS_SECTIONS }

export type CompanyInfoData = CompanyInfoValues
export type SocialLinksData = SocialLinksValues
export type FaqsData = FaqsValues
export type FaqData = FaqValues
export type PartnerBadgesData = PartnerBadgesValues
export type PartnerBadgeData = PartnerBadgeValues

// ── Trường dùng chung ────────────────────────────────────────────────────

/** Số điện thoại hiện cho khách: số, dấu chấm, khoảng trắng (dấu + đầu nếu là số quốc tế); 9–12 chữ số. */
const phoneText = () =>
  z
    .string()
    .trim()
    .min(1, "Nhập số điện thoại.")
    .regex(/^\+?[0-9][0-9 .]*[0-9]$/, "Chỉ dùng số, dấu chấm và khoảng trắng, ví dụ 038.260.2840.")
    .refine((value) => {
      const digits = phoneDigits(value).replace("+", "").length
      return digits >= 9 && digits <= 12
    }, "Số điện thoại có 9–12 chữ số.")

const emailText = () => z.string().trim().min(1, "Nhập email.").max(200, "Tối đa 200 ký tự.").pipe(z.email("Email chưa đúng, ví dụ hotro@viettinhnguyen.com."))

/** Địa chỉ trang ngoài, bắt buộc `https://`. */
const httpsUrl = (missing: string) =>
  z
    .string()
    .trim()
    .min(1, missing)
    .max(500, "Tối đa 500 ký tự.")
    .regex(/^https:\/\/[^\s/]+\S*$/, "Ghi đủ địa chỉ bắt đầu bằng https://")

// ── Thông tin công ty ────────────────────────────────────────────────────

export const companyInfoDraftSchema = z.object({
  name: draftText(200),
  address: draftText(300),
  hotline: draftText(40),
  website: draftText(500),
  email: draftText(200),
  zaloUrl: draftText(500),
  headOffice: draftText(300),
  officeAddress: draftText(400),
  partnerPhone: draftText(40),
  partnerEmail: draftText(200),
  legalName: draftText(200),
  taxCode: draftText(20),
  brandName: draftText(120),
})

export const companyInfoPublishSchema = z.object({
  name: requiredText(200, "Nhập tên công ty."),
  address: requiredText(300, "Nhập địa chỉ."),
  hotline: phoneText(),
  website: httpsUrl("Nhập website."),
  email: emailText(),
  zaloUrl: httpsUrl("Nhập link Zalo, ví dụ https://zalo.me/0382602840."),
  headOffice: requiredText(300, "Nhập địa chỉ trụ sở chính."),
  officeAddress: multilineText({ maxLines: 4, maxLineLength: 80 }).refine((value) => value !== "", "Nhập địa chỉ văn phòng."),
  partnerPhone: phoneText(),
  partnerEmail: emailText(),
  legalName: requiredText(200, "Nhập tên pháp nhân."),
  taxCode: z
    .string()
    .trim()
    .min(1, "Nhập mã số thuế.")
    .regex(/^[0-9]{10}(-[0-9]{3})?$/, "Mã số thuế gồm 10 chữ số (chi nhánh thêm -001…), ví dụ 0318813550."),
  brandName: requiredText(120, "Nhập tên thương hiệu."),
}) satisfies z.ZodType<CompanyInfoData>

export const COMPANY_INFO_FIELDS: Record<keyof CompanyInfoData, string> = {
  name: "Tên công ty",
  address: "Địa chỉ cơ sở",
  hotline: "Hotline Phòng Đào tạo",
  website: "Website",
  email: "Email hỗ trợ",
  zaloUrl: "Link Zalo tư vấn",
  headOffice: "Trụ sở chính",
  officeAddress: "Văn phòng nhận hồ sơ online",
  partnerPhone: "Điện thoại Hợp tác tuyển sinh",
  partnerEmail: "Email Hợp tác tuyển sinh",
  legalName: "Tên pháp nhân",
  taxCode: "Mã số thuế",
  brandName: "Tên thương hiệu",
}

// ── Mạng xã hội ──────────────────────────────────────────────────────────

const NETWORKS = SOCIAL_NETWORKS.map((item) => item.network) as [SocialNetwork, ...SocialNetwork[]]

export const socialLinksDraftSchema = z.object({
  links: z
    .array(
      z.object({
        network: z.enum(NETWORKS),
        label: draftText(120),
        href: draftText(500),
        isPlaceholder: z.boolean(),
      }),
    )
    .max(SOCIAL_NETWORKS.length),
})

export const socialLinksPublishSchema = z
  .object({
    links: z
      .array(
        z.object({
          network: z.enum(NETWORKS),
          label: requiredText(120, "Nhập tên đọc cho trình đọc màn hình, ví dụ Facebook Việt Tinh Nguyên."),
          href: linkText({ required: false }),
          isPlaceholder: z.boolean(),
        }),
      )
      .max(SOCIAL_NETWORKS.length),
  })
  .superRefine((data, ctx) => {
    const seen = new Set<string>()
    data.links.forEach((link, index) => {
      if (seen.has(link.network)) ctx.addIssue({ code: "custom", path: ["links", index, "network"], message: "Mạng này đã có ở trên." })
      seen.add(link.network)
      if (link.isPlaceholder && !link.href.startsWith("/")) {
        ctx.addIssue({ code: "custom", path: ["links", index, "href"], message: "Link tạm phải là một trang của site, ví dụ /." })
      }
    })
  }) satisfies z.ZodType<SocialLinksData>

export const SOCIAL_LINKS_FIELDS: Record<keyof SocialLinksData, string> = { links: "Mạng xã hội" }

// ── Câu hỏi thường gặp ───────────────────────────────────────────────────

/** Trang Liên hệ hiện hết, nên giữ danh sách ngắn. */
export const MAX_FAQS = 30

export const newFaq = (): FaqData => ({ key: crypto.randomUUID(), question: "", answer: "" })

export const faqsDraftSchema = z.object({
  items: z.array(z.object({ key: z.uuid(), question: draftText(300), answer: draftText(2000) })).max(MAX_FAQS, `Tối đa ${MAX_FAQS} câu.`),
})

export const faqsPublishSchema = z
  .object({
    items: z
      .array(
        z.object({
          key: z.uuid(),
          question: requiredText(300, "Nhập câu hỏi."),
          answer: requiredText(2000, "Nhập câu trả lời."),
        }),
      )
      .max(MAX_FAQS, `Tối đa ${MAX_FAQS} câu.`),
  })
  .superRefine((data, ctx) => {
    const keys = new Set<string>()
    data.items.forEach((item, index) => {
      if (keys.has(item.key)) ctx.addIssue({ code: "custom", path: ["items", index, "key"], message: "Hai câu hỏi trùng nhau." })
      keys.add(item.key)
    })
  }) satisfies z.ZodType<FaqsData>

export const FAQS_FIELDS: Record<keyof FaqsData, string> = { items: "Câu hỏi thường gặp" }

// ── Huy hiệu đối tác ─────────────────────────────────────────────────────

export const MAX_BADGES = 20

export const newBadge = (): PartnerBadgeData => ({ key: crypto.randomUUID(), label: "", size: 60, background: "#1a237e", fontSize: 10 })

const intRange = (min: number, max: number) =>
  z.number({ error: "Nhập một số." }).int("Nhập số nguyên.").min(min, `Từ ${min}.`).max(max, `Tối đa ${max}.`)

export const partnerBadgesDraftSchema = z.object({
  badges: z
    .array(
      z.object({
        key: z.uuid(),
        label: draftText(60),
        size: z.number().int().min(0).max(1000),
        background: draftText(7),
        fontSize: z.number().int().min(0).max(1000),
      }),
    )
    .max(MAX_BADGES, `Tối đa ${MAX_BADGES} huy hiệu.`),
})

export const partnerBadgesPublishSchema = z.object({
  badges: z
    .array(
      z.object({
        key: z.uuid(),
        label: multilineText({ maxLines: 3, maxLineLength: 20 }).refine((value) => value !== "", "Nhập chữ trên huy hiệu."),
        size: intRange(30, 160),
        background: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Màu dạng #RRGGBB, ví dụ #1a237e."),
        fontSize: intRange(8, 24),
      }),
    )
    .max(MAX_BADGES, `Tối đa ${MAX_BADGES} huy hiệu.`),
}) satisfies z.ZodType<PartnerBadgesData>

export const PARTNER_BADGES_FIELDS: Record<keyof PartnerBadgesData, string> = { badges: "Huy hiệu đối tác" }
