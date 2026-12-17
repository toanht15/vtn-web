import { describe, expect, it } from "vitest"

import { PRIVACY_POLICY_PATH } from "@/lib/seo"
import { companyInfo, faqs, privacyPolicy, socialLinks, termsOfUse } from "@/lib/site-data"

import type { PreviewDraft } from "./draft-overlay"
import {
  companyColumns,
  LEGAL_DOCUMENT_ENTITY,
  legalUpdatedAt,
  overlayLegalDrafts,
  overlaySettingsDrafts,
  PRIVACY_POLICY_SLUG,
  SETTINGS_SECTIONS,
  type SettingsRows,
  socialNetworkInfo,
  vietnamDate,
} from "./settings-entities"

const legalDocuments = [privacyPolicy, termsOfUse]

const rows = (): SettingsRows => ({
  settings: [{ id: 1, ...companyColumns(companyInfo) }],
  social: socialLinks.map((l, i) => ({ id: `s${i}`, slug: l.id, label: l.label, icon: l.icon, href: l.href, isPlaceholder: !!l.isPlaceholder, position: i })),
  faqs: faqs.map((f, i) => ({ id: `f${i}`, question: f.question, answer: f.answer, position: i })),
  badges: [],
})
const draft = (section: keyof typeof SETTINGS_SECTIONS, data: Record<string, unknown>): PreviewDraft => ({
  entityType: SETTINGS_SECTIONS[section].type,
  entityId: SETTINGS_SECTIONS[section].id,
  data,
})

describe("ngày cập nhật trang Pháp lý", () => {
  const before = { title: "A", summary: "B", body: "C", updatedAt: "2026-12-01" }

  it("hôm nay theo giờ Việt Nam (UTC+7)", () => {
    expect(vietnamDate(new Date("2026-12-17T16:59:00Z"))).toBe("2026-12-17")
    expect(vietnamDate(new Date("2026-12-17T17:00:00Z"))).toBe("2026-12-18")
  })

  it("nội dung đổi → hôm nay; không đổi → giữ ngày cũ", () => {
    const now = new Date("2026-12-20T03:00:00Z")
    expect(legalUpdatedAt({ slug: "x", title: "A", summary: "B", body: "C" }, before, now)).toBe("2026-12-01")
    expect(legalUpdatedAt({ slug: "x", title: "A", summary: "B", body: "C2" }, before, now)).toBe("2026-12-20")
    expect(legalUpdatedAt({ slug: "x", title: "A2", summary: "B", body: "C" }, before, now)).toBe("2026-12-20")
  })

  it("slug Chính sách bảo mật khớp đường dẫn trong footer / form Lead", () => {
    expect(PRIVACY_POLICY_PATH).toBe(`/${PRIVACY_POLICY_SLUG}`)
    expect(legalDocuments.some((doc) => doc.slug === PRIVACY_POLICY_SLUG)).toBe(true)
  })

  it("Xem trước chồng nháp lên đúng trang, ngày theo cùng luật", () => {
    const legalRows = legalDocuments.map((d, i) => ({ id: `l${i}`, ...d, position: i }))
    const now = new Date("2026-12-20T03:00:00Z")
    const result = overlayLegalDrafts(legalRows, [{ entityType: LEGAL_DOCUMENT_ENTITY, entityId: "l1", data: { title: "Mới", body: "" } }], now)
    expect(result[0]).toEqual(legalRows[0])
    // Thân bài rỗng trong nháp → giữ bản đang chạy.
    expect(result[1]).toEqual({ ...legalRows[1], title: "Mới", updatedAt: "2026-12-20" })
  })
})

describe("Xem trước Cài đặt site", () => {
  it("không có nháp → giữ nguyên", () => {
    const base = rows()
    expect(overlaySettingsDrafts(base, [])).toEqual(base)
  })

  it("Thông tin công ty: trường có chữ thay vào, trường trống giữ bản đang chạy", () => {
    const result = overlaySettingsDrafts(rows(), [draft("company", { hotline: " 0909.000.111 ", email: "", name: 5 })])
    expect(result.settings[0]).toMatchObject({ hotline: "0909.000.111", email: companyInfo.email, companyName: companyInfo.name })
  })

  it("FAQ: theo thứ tự nháp, bỏ câu chưa đủ chữ", () => {
    const result = overlaySettingsDrafts(rows(), [
      draft("faq", { items: [{ key: "k2", question: "Hai?", answer: "Có." }, { key: "k3", question: "Chưa trả lời?", answer: " " }, "rác"] }),
    ])
    expect(result.faqs).toEqual([{ id: "k2", question: "Hai?", answer: "Có.", position: 0 }])
  })

  it("Mạng xã hội: bỏ mạng không biết và mạng trùng; icon theo mạng", () => {
    const result = overlaySettingsDrafts(rows(), [
      draft("social", {
        links: [
          { network: "instagram", label: "IG", href: "https://instagram.com/vtn", isPlaceholder: false },
          { network: "tiktok", label: "TikTok", href: "https://tiktok.com" },
          { network: "instagram", label: "IG 2", href: "" },
        ],
      }),
    ])
    expect(result.social).toEqual([
      expect.objectContaining({ slug: "instagram", label: "IG", icon: socialNetworkInfo("instagram")!.icon, href: "https://instagram.com/vtn", position: 0 }),
    ])
  })

  it("nháp sai id (không phải mục cố định) bị bỏ qua", () => {
    const base = rows()
    expect(overlaySettingsDrafts(base, [{ entityType: "faqs", entityId: "khac", data: { items: [] } }])).toEqual(base)
  })
})
