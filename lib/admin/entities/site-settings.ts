import { asc, eq } from "drizzle-orm"

import type { EntityDefinition } from "@/lib/admin-kit/publishing/types"
import {
  badgeColumns,
  companyColumns,
  faqColumns,
  SETTINGS_SECTIONS,
  socialColumns,
  toBadgeValues,
  toCompanyValues,
  toFaqValues,
  toSocialValues,
} from "@/lib/db/settings-entities"
import { faqs, partnerBadges, siteSettings, socialLinks } from "@/lib/db/schema"

import type { DbOrTx } from "../publishing-store"
import {
  type CompanyInfoData,
  companyInfoDraftSchema,
  companyInfoPublishSchema,
  type FaqsData,
  faqsDraftSchema,
  faqsPublishSchema,
  type PartnerBadgesData,
  partnerBadgesDraftSchema,
  partnerBadgesPublishSchema,
  type SocialLinksData,
  socialLinksDraftSchema,
  socialLinksPublishSchema,
} from "./site-settings-schema"

// Cài đặt site (#169): bốn mục, mỗi mục là một bảng (một dòng `site_settings`, hoặc cả danh sách) với id cố định
// (`SETTINGS_SECTIONS`). Không Thêm / Xoá mục: chỉ sửa và Xuất bản. Danh sách (mạng xã hội, FAQ, huy hiệu) được
// thay cả khi Xuất bản; thứ tự trên form = `position`. Không bảng nào khác trỏ tới các dòng này.

const { company, social, faq, partners } = SETTINGS_SECTIONS

const missing = (label: string) => ({ "": `Không tìm thấy ${label}. Tải lại trang.` })

export const companyInfoEntity: EntityDefinition<CompanyInfoData, DbOrTx> = {
  type: company.type,
  draftSchema: companyInfoDraftSchema,
  publishSchema: companyInfoPublishSchema,
  label: () => company.label,
  async readPublished(db, id) {
    if (id !== company.id) return null
    const [row] = await db.select().from(siteSettings).where(eq(siteSettings.id, 1))
    return row ? toCompanyValues(row) : null
  },
  async writePublished(db, _id, data, before) {
    if (!before) throw new Error("Thông tin công ty: chưa có dòng site_settings")
    await db.update(siteSettings).set(companyColumns(data)).where(eq(siteSettings.id, 1))
  },
  checkPublish: (_data, before) => (before ? null : missing(company.label)),
}

export const socialLinksEntity: EntityDefinition<SocialLinksData, DbOrTx> = {
  type: social.type,
  draftSchema: socialLinksDraftSchema,
  publishSchema: socialLinksPublishSchema,
  label: () => social.label,
  async readPublished(db, id) {
    if (id !== social.id) return null
    const rows = await db.select().from(socialLinks).orderBy(asc(socialLinks.position))
    return { links: rows.map(toSocialValues) }
  },
  async writePublished(db, _id, data) {
    await db.delete(socialLinks)
    if (data.links.length) await db.insert(socialLinks).values(data.links.map((link, i) => socialColumns(link, i)))
  },
}

export const faqsEntity: EntityDefinition<FaqsData, DbOrTx> = {
  type: faq.type,
  draftSchema: faqsDraftSchema,
  publishSchema: faqsPublishSchema,
  label: () => faq.label,
  async readPublished(db, id) {
    if (id !== faq.id) return null
    const rows = await db.select().from(faqs).orderBy(asc(faqs.position))
    return { items: rows.map(toFaqValues) }
  },
  async writePublished(db, _id, data) {
    // id dòng = `key` của câu hỏi, để Lịch sử so được "câu nào đổi" qua các lần Xuất bản.
    await db.delete(faqs)
    if (data.items.length) await db.insert(faqs).values(data.items.map((item, i) => ({ id: item.key, ...faqColumns(item, i) })))
  },
}

export const partnerBadgesEntity: EntityDefinition<PartnerBadgesData, DbOrTx> = {
  type: partners.type,
  draftSchema: partnerBadgesDraftSchema,
  publishSchema: partnerBadgesPublishSchema,
  label: () => partners.label,
  async readPublished(db, id) {
    if (id !== partners.id) return null
    const rows = await db.select().from(partnerBadges).orderBy(asc(partnerBadges.position))
    return { badges: rows.map(toBadgeValues) }
  },
  async writePublished(db, _id, data) {
    await db.delete(partnerBadges)
    if (data.badges.length) {
      await db.insert(partnerBadges).values(data.badges.map((badge, i) => ({ id: badge.key, ...badgeColumns(badge, i) })))
    }
  },
}

/** Bản đang chạy của cả bốn mục (màn danh sách Cài đặt site). */
export async function readSettingsSections(db: DbOrTx) {
  const [companyData, socialData, faqData, badgeData] = await Promise.all([
    companyInfoEntity.readPublished(db, company.id),
    socialLinksEntity.readPublished(db, social.id),
    faqsEntity.readPublished(db, faq.id),
    partnerBadgesEntity.readPublished(db, partners.id),
  ])
  return { company: companyData, social: socialData!, faq: faqData!, partners: badgeData! }
}
