// Cài đặt site + trang Pháp lý (#169) trên Postgres thật: bốn mục Cài đặt site và hai trang Pháp lý qua Nháp / Xuất
// bản, Xem trước (nháp chồng lên trong readSiteSettings / readLegalDocuments), ngày cập nhật = phiên bản Chính sách
// bảo mật. Chạy bằng `pnpm test:db`.
import { randomBytes } from "node:crypto"

import { eq } from "drizzle-orm"
import postgres from "postgres"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { publish, saveDraft } from "@/lib/admin-kit/publishing/workflow"
import { createDb, databaseUrlFromEnv, type Db } from "@/lib/db/client"
import { contentFromFiles } from "@/lib/db/content"
import { runMigrations } from "@/lib/db/migrate"
import { readLegalDocuments, readSiteSettings } from "@/lib/db/read-content"
import { readPreviewDrafts } from "@/lib/db/read-drafts"
import * as s from "@/lib/db/schema"
import { seedContent } from "@/lib/db/seed"
import { PRIVACY_POLICY_SLUG, vietnamDate } from "@/lib/db/settings-entities"

import { legalDocumentEntity, listLegalDocuments } from "./entities/legal-document"
import { legalDocumentPublishSchema } from "./entities/legal-document-schema"
import { companyInfoEntity, faqsEntity, partnerBadgesEntity, readSettingsSections, socialLinksEntity } from "./entities/site-settings"
import {
  companyInfoPublishSchema,
  faqsPublishSchema,
  newFaq,
  partnerBadgesPublishSchema,
  SETTINGS_SECTIONS,
  socialLinksPublishSchema,
} from "./entities/site-settings-schema"
import { createPublishingStore } from "./publishing-store"

const serverUrl = process.env.TEST_DATABASE_URL || databaseUrlFromEnv()
const testDbName = `vtn_test_${randomBytes(4).toString("hex")}`
const files = contentFromFiles()
const { company, social, faq, partners } = SETTINGS_SECTIONS

let admin: postgres.Sql
let db: Db
let close: () => Promise<void>
let store: ReturnType<typeof createPublishingStore>
let actor: { id: string; name: string }

beforeAll(async () => {
  admin = postgres(serverUrl, { onnotice: () => {} })
  await admin.unsafe(`CREATE DATABASE ${testDbName}`)
  const url = new URL(serverUrl)
  url.pathname = `/${testDbName}`
  ;({ db, close } = createDb(url.toString()))
  await runMigrations(db)
  await seedContent(db, files)
  const [user] = await db.insert(s.users).values({ name: "Quản trị Hà", email: "ha@example.com", role: "admin" }).returning()
  actor = { id: user.id, name: user.name }
  store = createPublishingStore(db)
})

afterAll(async () => {
  await close?.()
  await admin?.unsafe(`DROP DATABASE IF EXISTS ${testDbName} WITH (FORCE)`)
  await admin?.end()
})

const fresh = { draftVersion: null, revisionId: null }

describe("dữ liệu seed", () => {
  it("bốn mục đọc ra đúng dữ liệu seed và qua được validate Xuất bản", async () => {
    const sections = await readSettingsSections(db)
    expect(companyInfoPublishSchema.parse(sections.company)).toEqual(sections.company)
    expect(socialLinksPublishSchema.parse(sections.social)).toEqual(sections.social)
    expect(faqsPublishSchema.parse(sections.faq)).toEqual(sections.faq)
    expect(partnerBadgesPublishSchema.parse(sections.partners)).toEqual(sections.partners)
    expect(sections.company).toEqual(files.companyInfo)
    expect(sections.faq.items.map(({ question, answer }) => ({ question, answer }))).toEqual(files.faqs)
  })

  it("hai trang Pháp lý qua được validate Xuất bản", async () => {
    for (const doc of await listLegalDocuments(db)) expect(legalDocumentPublishSchema.parse(doc.data)).toEqual(doc.data)
  })

  it("id ngoài mục của mình → không có bản đang chạy", async () => {
    expect(await companyInfoEntity.readPublished(db, faq.id)).toBeNull()
    expect(await faqsEntity.readPublished(db, company.id)).toBeNull()
  })
})

describe("Xuất bản", () => {
  it("Thông tin công ty: hotline mới vào site_settings và readSiteSettings", async () => {
    const before = (await companyInfoEntity.readPublished(db, company.id))!
    const result = await publish(store, companyInfoEntity, {
      id: company.id,
      expected: fresh,
      actor,
      data: { ...before, hotline: "  0909.123.456 " },
    })
    expect(result).toMatchObject({ ok: true, changedFields: ["hotline"] })
    expect((await readSiteSettings(db)).companyInfo.hotline).toBe("0909.123.456")

    // Trả về như cũ.
    const back = await publish(store, companyInfoEntity, { id: company.id, expected: result.ok ? result.token : fresh, actor, data: before })
    expect(back.ok).toBe(true)
  })

  it("hotline sai dạng → lỗi đúng ô, không ghi gì", async () => {
    const before = (await companyInfoEntity.readPublished(db, company.id))!
    const result = await publish(store, companyInfoEntity, { id: company.id, expected: fresh, actor, data: { ...before, hotline: "gọi 0909" } })
    expect(result).toMatchObject({ ok: false, reason: "invalid", errors: { hotline: expect.any(String) } })
    expect((await readSiteSettings(db)).companyInfo.hotline).toBe(files.companyInfo.hotline)
  })

  it("FAQ: đổi thứ tự, thêm, bỏ câu hỏi — site theo đúng thứ tự trên form", async () => {
    const before = (await faqsEntity.readPublished(db, faq.id))!
    const added = { ...newFaq(), question: "Câu hỏi mới?", answer: "Câu trả lời mới." }
    const items = [before.items[1], added, before.items[0], ...before.items.slice(3)]
    const result = await publish(store, faqsEntity, { id: faq.id, expected: fresh, actor, data: { items } })
    expect(result).toMatchObject({ ok: true, changedFields: ["items"] })
    expect((await readSiteSettings(db)).faqs.map((f) => f.question)).toEqual(items.map((i) => i.question))
    // id dòng = key của câu hỏi: đổi thứ tự không đổi id.
    expect((await faqsEntity.readPublished(db, faq.id))!.items.map((i) => i.key)).toEqual(items.map((i) => i.key))

    const back = await publish(store, faqsEntity, { id: faq.id, expected: result.ok ? result.token : fresh, actor, data: before })
    expect(back.ok).toBe(true)
    expect((await readSiteSettings(db)).faqs).toEqual(files.faqs)
  })

  it("Mạng xã hội: link thật, bỏ một mạng; link tạm phải trỏ về site", async () => {
    const before = (await socialLinksEntity.readPublished(db, social.id))!
    const bad = await publish(store, socialLinksEntity, {
      id: social.id,
      expected: fresh,
      actor,
      data: { links: [{ ...before.links[0], href: "https://facebook.com/vtn", isPlaceholder: true }] },
    })
    expect(bad).toMatchObject({ ok: false, errors: { "links.0.href": expect.any(String) } })

    const links = [{ ...before.links[0], href: "https://www.facebook.com/viettinhnguyen", isPlaceholder: false }, ...before.links.slice(2)]
    const result = await publish(store, socialLinksEntity, { id: social.id, expected: fresh, actor, data: { links } })
    expect(result.ok).toBe(true)
    const site = (await readSiteSettings(db)).socialLinks
    expect(site.map((l) => l.id)).toEqual(links.map((l) => l.network))
    expect(site[0]).toEqual({ id: "facebook", label: links[0].label, icon: "/footer/fb-home10-icon.svg", href: links[0].href })

    await publish(store, socialLinksEntity, { id: social.id, expected: result.ok ? result.token : fresh, actor, data: before })
    expect((await readSiteSettings(db)).socialLinks).toEqual(files.socialLinks)
  })

  it("Huy hiệu đối tác: số ngoài khoảng → lỗi đúng ô", async () => {
    const before = (await partnerBadgesEntity.readPublished(db, partners.id))!
    const badges = before.badges.map((badge, i) => (i === 1 ? { ...badge, size: 0, background: "blue" } : badge))
    const result = await publish(store, partnerBadgesEntity, { id: partners.id, expected: fresh, actor, data: { badges } })
    expect(result).toMatchObject({ ok: false, errors: { "badges.1.size": "Từ 30.", "badges.1.background": expect.any(String) } })
  })
})

describe("trang Pháp lý: ngày cập nhật = phiên bản Chính sách bảo mật", () => {
  async function privacy() {
    const doc = (await listLegalDocuments(db)).find((d) => d.data.slug === PRIVACY_POLICY_SLUG)!
    return doc
  }

  it("đổi nội dung → ngày cập nhật thành hôm nay (giờ Việt Nam); seed giữ ngày cũ", async () => {
    const doc = await privacy()
    expect(doc.updatedAt).toBe(files.legalDocuments.find((d) => d.slug === PRIVACY_POLICY_SLUG)!.updatedAt)
    const result = await publish(store, legalDocumentEntity, {
      id: doc.id,
      expected: fresh,
      actor,
      data: { ...doc.data, body: `${doc.data.body}\n\nĐoạn mới.` },
    })
    expect(result).toMatchObject({ ok: true, changedFields: ["body"] })
    const after = await privacy()
    expect(after.updatedAt).toBe(vietnamDate(new Date()))
    expect((await readLegalDocuments(db)).find((d) => d.slug === PRIVACY_POLICY_SLUG)!.updatedAt).toBe(vietnamDate(new Date()))
  })

  it("không đổi đường dẫn được", async () => {
    const doc = await privacy()
    const result = await publish(store, legalDocumentEntity, {
      id: doc.id,
      expected: { draftVersion: null, revisionId: (await store.transaction((tx) => tx.latestRevision("legal-document", doc.id)))?.id ?? null },
      actor,
      data: { ...doc.data, slug: "chinh-sach-moi" },
    })
    expect(result).toMatchObject({ ok: false, errors: { slug: expect.any(String) } })
  })

  it("Xem trước: nháp chồng lên, ngày cập nhật đổi theo; bản đang chạy không đổi", async () => {
    await db.update(s.legalDocuments).set({ updatedAt: "2026-01-02" }).where(eq(s.legalDocuments.slug, "dieu-khoan-su-dung"))
    const terms = (await listLegalDocuments(db)).find((d) => d.data.slug === "dieu-khoan-su-dung")!
    const saved = await saveDraft(store, legalDocumentEntity, {
      id: terms.id,
      expected: fresh,
      actor,
      data: { ...terms.data, title: "Điều khoản (nháp)" },
    })
    expect(saved.ok).toBe(true)
    const faqDraft = await saveDraft(store, faqsEntity, {
      id: faq.id,
      expected: { draftVersion: null, revisionId: (await store.transaction((tx) => tx.latestRevision(faq.type, faq.id)))?.id ?? null },
      actor,
      data: { items: [{ ...newFaq(), question: "Chỉ có trong nháp?", answer: "Đúng." }] },
    })
    expect(faqDraft.ok).toBe(true)

    const drafts = await readPreviewDrafts(db)
    const preview = (await readLegalDocuments(db, drafts)).find((d) => d.slug === "dieu-khoan-su-dung")!
    expect(preview).toMatchObject({ title: "Điều khoản (nháp)", updatedAt: vietnamDate(new Date()) })
    expect((await readSiteSettings(db, drafts)).faqs).toEqual([{ question: "Chỉ có trong nháp?", answer: "Đúng." }])

    expect((await readLegalDocuments(db)).find((d) => d.slug === "dieu-khoan-su-dung")).toMatchObject({ title: terms.data.title, updatedAt: "2026-01-02" })
    expect((await readSiteSettings(db)).faqs).toEqual(files.faqs)
  })
})
