// Cài đặt site và trang Pháp lý như các loại mục của Nháp / Xuất bản (#169): tên loại mục, id cố định, dữ liệu
// form, cách đổi dữ liệu form thành cột bảng typed — dùng chung cho Xuất bản (lib/admin/entities/site-settings.ts,
// legal-document.ts) và Xem trước (`overlaySettingsDrafts`, `overlayLegalDrafts`, gọi trong lib/db/read-content.ts).
// Site không import khu admin, nên phần dùng chung nằm ở đây. Chỉ có hàm thuần: form client import file này.
import type { PreviewDraft } from "./draft-overlay"
import type * as s from "./schema"

/**
 * Cài đặt site chia bốn mục, mỗi mục Nháp / Xuất bản / Lịch sử riêng — hai người sửa FAQ và hotline cùng lúc
 * không chặn nhau. Mỗi mục là cả một bảng (một dòng `site_settings`, hoặc cả danh sách), nên id trong
 * drafts / revisions là một UUID cố định thay cho id dòng.
 */
export const SETTINGS_SECTIONS = {
  company: { type: "company-info", id: "00000000-0000-4000-8000-000000000169", label: "Thông tin công ty" },
  social: { type: "social-links", id: "00000000-0000-4000-8000-000000000170", label: "Mạng xã hội" },
  faq: { type: "faqs", id: "00000000-0000-4000-8000-000000000171", label: "Câu hỏi thường gặp (FAQ)" },
  partners: { type: "partner-badges", id: "00000000-0000-4000-8000-000000000172", label: "Huy hiệu đối tác" },
} as const

export type SettingsSection = keyof typeof SETTINGS_SECTIONS

/** Trang Pháp lý (Chính sách bảo mật, Điều khoản sử dụng): id = `legal_documents.id`. */
export const LEGAL_DOCUMENT_ENTITY = "legal-document"

/** Slug của Chính sách bảo mật: `updated_at` của nó là `policy_version` ghi kèm mỗi Lead. */
export const PRIVACY_POLICY_SLUG = "chinh-sach-bao-mat"

// ── Dữ liệu form ─────────────────────────────────────────────────────────

export type CompanyInfoValues = {
  name: string
  address: string
  hotline: string
  website: string
  email: string
  zaloUrl: string
  headOffice: string
  officeAddress: string
  partnerPhone: string
  partnerEmail: string
  legalName: string
  taxCode: string
  brandName: string
}

/** Mạng xã hội có icon sẵn trong public/footer/. Đường dẫn (slug) của link = mạng, nên mỗi mạng một link. */
export const SOCIAL_NETWORKS = [
  { network: "facebook", name: "Facebook", icon: "/footer/fb-home10-icon.svg" },
  { network: "linkedin", name: "LinkedIn", icon: "/footer/linkedin-home10-icon.svg" },
  { network: "threads", name: "Threads", icon: "/footer/threads-home10-icon.svg" },
  { network: "instagram", name: "Instagram", icon: "/footer/instagram-home10-icon.svg" },
] as const

export type SocialNetwork = (typeof SOCIAL_NETWORKS)[number]["network"]

export const socialNetworkInfo = (network: string) => SOCIAL_NETWORKS.find((item) => item.network === network)

export type SocialLinkValues = {
  network: SocialNetwork
  /** Tên đọc cho trình đọc màn hình (aria-label), vd "Facebook Việt Tinh Nguyên". */
  label: string
  /** Rỗng = chưa có link: icon không hiện. */
  href: string
  /** Link tạm trỏ về trang của site trong khi chờ link thật: mở ngay tại tab. */
  isPlaceholder: boolean
}

export type SocialLinksValues = { links: SocialLinkValues[] }

export type FaqValues = { key: string; question: string; answer: string }
export type FaqsValues = { items: FaqValues[] }

export type PartnerBadgeValues = { key: string; label: string; size: number; background: string; fontSize: number }
export type PartnerBadgesValues = { badges: PartnerBadgeValues[] }

/** Phần sửa được của một trang Pháp lý. Đường dẫn cố định (route riêng); ngày cập nhật do Xuất bản đặt. */
export type LegalDocumentValues = { slug: string; title: string; summary: string; body: string }

// ── Cột bảng typed ───────────────────────────────────────────────────────

type SettingsRow = typeof s.siteSettings.$inferSelect
type SocialRow = typeof s.socialLinks.$inferSelect
type FaqRow = typeof s.faqs.$inferSelect
type BadgeRow = typeof s.partnerBadges.$inferSelect
type LegalRow = typeof s.legalDocuments.$inferSelect

export function companyColumns(data: CompanyInfoValues): Omit<SettingsRow, "id"> {
  return {
    companyName: data.name,
    address: data.address,
    hotline: data.hotline,
    website: data.website,
    email: data.email,
    zaloUrl: data.zaloUrl,
    headOffice: data.headOffice,
    officeAddress: data.officeAddress,
    partnerPhone: data.partnerPhone,
    partnerEmail: data.partnerEmail,
    legalName: data.legalName,
    taxCode: data.taxCode,
    brandName: data.brandName,
  }
}

export const toCompanyValues = (row: SettingsRow): CompanyInfoValues => ({
  name: row.companyName,
  address: row.address,
  hotline: row.hotline,
  website: row.website,
  email: row.email,
  zaloUrl: row.zaloUrl,
  headOffice: row.headOffice,
  officeAddress: row.officeAddress,
  partnerPhone: row.partnerPhone,
  partnerEmail: row.partnerEmail,
  legalName: row.legalName,
  taxCode: row.taxCode,
  brandName: row.brandName,
})

export function socialColumns(link: SocialLinkValues, position: number): Omit<SocialRow, "id"> {
  return {
    slug: link.network,
    label: link.label,
    icon: socialNetworkInfo(link.network)?.icon ?? "",
    href: link.href,
    isPlaceholder: link.isPlaceholder,
    position,
  }
}

export const toSocialValues = (row: SocialRow): SocialLinkValues => ({
  network: row.slug as SocialNetwork,
  label: row.label,
  href: row.href,
  isPlaceholder: row.isPlaceholder,
})

/** `key` của câu hỏi / huy hiệu = id dòng (đổi thứ tự không đổi key). */
export const toFaqValues = (row: FaqRow): FaqValues => ({ key: row.id, question: row.question, answer: row.answer })
export const faqColumns = (item: FaqValues, position: number): Omit<FaqRow, "id"> => ({
  question: item.question,
  answer: item.answer,
  position,
})

export const toBadgeValues = (row: BadgeRow): PartnerBadgeValues => ({
  key: row.id,
  label: row.label,
  size: row.size,
  background: row.background,
  fontSize: row.fontSize,
})
export const badgeColumns = (badge: PartnerBadgeValues, position: number): Omit<BadgeRow, "id"> => ({
  label: badge.label,
  size: badge.size,
  background: badge.background,
  fontSize: badge.fontSize,
  position,
})

export const toLegalValues = (row: LegalRow): LegalDocumentValues => ({
  slug: row.slug,
  title: row.title,
  summary: row.summary,
  body: row.body,
})

/** Ngày hôm nay theo giờ Việt Nam (UTC+7, không đổi giờ mùa hè), `YYYY-MM-DD`. */
export function vietnamDate(now: Date): string {
  return new Date(now.getTime() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10)
}

/**
 * Ngày cập nhật sau khi Xuất bản một trang Pháp lý: nội dung (tiêu đề, tóm tắt, thân bài) đổi → hôm nay (giờ Việt
 * Nam); không đổi → giữ ngày cũ. Với Chính sách bảo mật, ngày này là `policy_version` của mỗi Lead gửi sau đó —
 * nên không ai được sửa tay, và sửa chữ mà quên đổi ngày là không thể. Bản chính xác khách đã thấy: revision có
 * `published_at` ngay trước `consent_shown_at` của Lead.
 */
export function legalUpdatedAt(data: LegalDocumentValues, before: Pick<LegalRow, "title" | "summary" | "body" | "updatedAt">, now: Date): string {
  const changed = data.title !== before.title || data.summary !== before.summary || data.body !== before.body
  return changed ? vietnamDate(now) : before.updatedAt
}

// ── Xem trước ────────────────────────────────────────────────────────────

const text = (value: unknown, fallback: string) => (typeof value === "string" ? value.trim() : fallback)
const nonEmpty = (value: unknown, fallback: string) => text(value, "") || fallback
const int = (value: unknown, fallback: number) => (typeof value === "number" && Number.isInteger(value) && value > 0 ? value : fallback)
const HEX = /^#[0-9a-fA-F]{6}$/
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null

/** Phần tử dạng object của một mảng trong nháp; không phải mảng → null (giữ bản đang chạy). */
const draftList = (value: unknown) => (Array.isArray(value) ? value.filter(isRecord) : null)

export type SettingsRows = { settings: SettingsRow[]; social: SocialRow[]; faqs: FaqRow[]; badges: BadgeRow[] }

/**
 * Chồng nháp bốn mục Cài đặt site lên dòng bảng typed (#163, plan §7.2). Trường bắt buộc còn trống trong nháp giữ
 * giá trị đang chạy; phần tử danh sách chưa đủ để hiện (câu hỏi chưa có chữ, mạng không biết) bị bỏ qua.
 */
export function overlaySettingsDrafts(rows: SettingsRows, drafts: readonly PreviewDraft[]): SettingsRows {
  let { settings, social, faqs, badges } = rows
  for (const draft of drafts) {
    const data = draft.data
    if (draft.entityType === SETTINGS_SECTIONS.company.type && draft.entityId === SETTINGS_SECTIONS.company.id) {
      settings = settings.map((row) => {
        const current = toCompanyValues(row)
        const merged = Object.fromEntries(
          (Object.keys(current) as (keyof CompanyInfoValues)[]).map((key) => [key, nonEmpty(data[key], current[key])]),
        ) as CompanyInfoValues
        return { ...row, ...companyColumns(merged) }
      })
    } else if (draft.entityType === SETTINGS_SECTIONS.social.type && draft.entityId === SETTINGS_SECTIONS.social.id) {
      const list = draftList(data.links)
      if (!list) continue
      const seen = new Set<string>()
      social = list.flatMap((item, index) => {
        const network = text(item.network, "")
        if (!socialNetworkInfo(network) || seen.has(network)) return []
        seen.add(network)
        const values: SocialLinkValues = {
          network: network as SocialNetwork,
          label: nonEmpty(item.label, socialNetworkInfo(network)!.name),
          href: text(item.href, ""),
          isPlaceholder: item.isPlaceholder === true,
        }
        return [{ id: `${draft.entityId}:${network}`, ...socialColumns(values, index) }]
      })
    } else if (draft.entityType === SETTINGS_SECTIONS.faq.type && draft.entityId === SETTINGS_SECTIONS.faq.id) {
      const list = draftList(data.items)
      if (!list) continue
      faqs = list
        .map((item) => ({ key: text(item.key, ""), question: text(item.question, ""), answer: text(item.answer, "") }))
        .filter((item) => item.question && item.answer)
        .map((item, index) => ({ id: item.key || `${draft.entityId}:${index}`, ...faqColumns(item, index) }))
    } else if (draft.entityType === SETTINGS_SECTIONS.partners.type && draft.entityId === SETTINGS_SECTIONS.partners.id) {
      const list = draftList(data.badges)
      if (!list) continue
      badges = list
        .map((item) => ({
          key: text(item.key, ""),
          label: text(item.label, ""),
          size: int(item.size, 60),
          background: HEX.test(text(item.background, "")) ? text(item.background, "") : "#1a237e",
          fontSize: int(item.fontSize, 10),
        }))
        .filter((badge) => badge.label)
        .map((badge, index) => ({ id: badge.key || `${draft.entityId}:${index}`, ...badgeColumns(badge, index) }))
    }
  }
  return { settings, social, faqs, badges }
}

/** Chồng nháp trang Pháp lý: tiêu đề / tóm tắt / thân bài; nội dung đổi thì ngày cập nhật thành hôm nay (như Xuất bản). */
export function overlayLegalDrafts(rows: LegalRow[], drafts: readonly PreviewDraft[], now: Date): LegalRow[] {
  const mine = drafts.filter((draft) => draft.entityType === LEGAL_DOCUMENT_ENTITY)
  if (!mine.length) return rows
  return rows.map((row) => {
    const draft = mine.find((item) => item.entityId === row.id)
    if (!draft) return row
    const values: LegalDocumentValues = {
      slug: row.slug,
      title: nonEmpty(draft.data.title, row.title),
      summary: nonEmpty(draft.data.summary, row.summary),
      body: nonEmpty(draft.data.body, row.body),
    }
    return { ...row, title: values.title, summary: values.summary, body: values.body, updatedAt: legalUpdatedAt(values, row, now) }
  })
}
