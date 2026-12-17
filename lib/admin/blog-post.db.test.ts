// Bài viết qua Nháp / Xuất bản trên Postgres thật (#166): tạo bài mới → lên /blog (readBlog = nguồn của /blog,
// trang bài, trang chủ, sitemap, Ô tìm kiếm); Ưu đãi hot chỉ cho chuyên mục Ưu đãi (schema + trigger DB); Gỡ
// xuống → rời site, dữ liệu còn trong admin; hashtag; ảnh Thư viện ảnh; Xem trước. Chạy bằng `pnpm test:db`.
import { randomBytes, randomUUID } from "node:crypto"

import { eq } from "drizzle-orm"
import postgres from "postgres"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { publish, remove, saveDraft } from "@/lib/admin-kit/publishing/workflow"
import { buildSearchIndex } from "@/lib/site-search"
import { createDb, databaseUrlFromEnv, type Db } from "@/lib/db/client"
import { contentFromFiles } from "@/lib/db/content"
import { runMigrations } from "@/lib/db/migrate"
import { readBlog } from "@/lib/db/read-content"
import { readPreviewDrafts } from "@/lib/db/read-drafts"
import { readRedirects } from "@/lib/db/redirects"
import * as s from "@/lib/db/schema"
import { seedContent } from "@/lib/db/seed"

import { loadEditState } from "./edit-state"
import { blogPostEntity, listPublishedBlogPosts } from "./entities/blog-post"
import { type BlogPostData, blogPostPublishSchema, EMPTY_BLOG_POST, HOT_OFFER_ONLY_UU_DAI } from "./entities/blog-post-schema"
import { mediaUsageList } from "./media"
import { createPublishingStore } from "./publishing-store"

const serverUrl = process.env.TEST_DATABASE_URL || databaseUrlFromEnv()
const testDbName = `vtn_test_${randomBytes(4).toString("hex")}`

let admin: postgres.Sql
let db: Db
let close: () => Promise<void>
let store: ReturnType<typeof createPublishingStore>
let actor: { id: string; name: string }

const fresh = { draftVersion: null, revisionId: null }

beforeAll(async () => {
  admin = postgres(serverUrl, { onnotice: () => {} })
  await admin.unsafe(`CREATE DATABASE ${testDbName}`)
  const url = new URL(serverUrl)
  url.pathname = `/${testDbName}`
  ;({ db, close } = createDb(url.toString()))
  await runMigrations(db)
  await seedContent(db, contentFromFiles())
  const [user] = await db.insert(s.users).values({ name: "Biên tập Lan", email: "lan@example.com", role: "editor" }).returning()
  actor = { id: user.id, name: user.name }
  store = createPublishingStore(db)
})

afterAll(async () => {
  await close?.()
  await admin?.unsafe(`DROP DATABASE IF EXISTS ${testDbName} WITH (FORCE)`)
  await admin?.end()
})

async function postId(slug: string) {
  const [row] = await db.select({ id: s.blogPosts.id }).from(s.blogPosts).where(eq(s.blogPosts.slug, slug))
  return row.id
}

async function publishPost(id: string, change: (data: BlogPostData) => BlogPostData) {
  const state = await loadEditState(db, blogPostEntity, id)
  return publish(store, blogPostEntity, { id, data: change(state.published!), expected: state.token, actor })
}

const sitePost = async (slug: string) => (await readBlog(db)).blogPosts.find((p) => p.slug === slug)

async function insertMedia() {
  const mediaId = randomUUID()
  await db.insert(s.media).values({
    id: mediaId,
    key: mediaId,
    filename: "bai-viet.jpg",
    sourceFormat: "jpeg",
    sourceBytes: 1000,
    width: 1600,
    height: 1000,
    variants: [
      { key: `${mediaId}/960w.webp`, width: 960, height: 600, format: "webp", bytes: 10 },
      { key: `${mediaId}/960w.avif`, width: 960, height: 600, format: "avif", bytes: 8 },
    ],
  })
  return mediaId
}

describe("dữ liệu seed", () => {
  it("mọi bài: publishSchema không đổi gì; site đọc ra đúng hashtag", async () => {
    const site = await readBlog(db)
    const rows = await listPublishedBlogPosts(db)
    expect(rows).toHaveLength(site.blogPosts.length)
    for (const row of rows) {
      expect(blogPostPublishSchema.parse(row.data)).toEqual(row.data)
      expect(site.blogPosts.find((p) => p.slug === row.data.slug)?.hashtags ?? []).toEqual(row.data.hashtags)
    }
  })
})

describe("Bài viết mới: Lưu nháp → Xuất bản → lên site → Gỡ xuống", () => {
  const id = randomUUID()
  let mediaId: string

  it("nháp chưa lên site; Xuất bản thì có trên /blog, Ô tìm kiếm, kèm hashtag và ảnh Thư viện", async () => {
    mediaId = await insertMedia()
    const data: BlogPostData = {
      ...EMPTY_BLOG_POST,
      slug: "bai-moi-166",
      title: "Bài mới 166",
      category: "tin-tuc",
      excerpt: "Tóm tắt bài mới.",
      publishedAt: "2026-12-17",
      body: "**Nội dung** bài mới.",
      hashtags: ["#NVSP", "Mới166"],
      image: { mediaId, alt: "Ảnh bài mới" },
    }
    expect(await saveDraft(store, blogPostEntity, { id, data, expected: fresh, actor })).toMatchObject({ ok: true })
    expect(await sitePost("bai-moi-166")).toBeUndefined()

    const draft = await loadEditState(db, blogPostEntity, id)
    expect(await publish(store, blogPostEntity, { id, data, expected: draft.token, actor })).toMatchObject({ ok: true })
    const site = await readBlog(db)
    expect(site.blogPosts.find((p) => p.slug === "bai-moi-166")).toEqual({
      slug: "bai-moi-166",
      title: "Bài mới 166",
      categoryId: "tin-tuc",
      hashtags: ["nvsp", "moi166"],
      excerpt: "Tóm tắt bài mới.",
      publishedAt: "2026-12-17",
      image: `/media/${mediaId}/960w.webp`,
      imageAlt: "Ảnh bài mới",
      body: "**Nội dung** bài mới.",
    })
    const index = buildSearchIndex({ courses: [], posts: site.blogPosts, blogCategories: site.blogCategories, journal: [] })
    expect(JSON.stringify(index)).toContain("bai-moi-166")
    expect((await mediaUsageList(db, mediaId)).map((u) => u.label)).toEqual(["Bài viết “Bài mới 166” · Ảnh bài viết"])
    expect((await loadEditState(db, blogPostEntity, id)).published).toMatchObject({ hashtags: ["nvsp", "moi166"], imagePath: "" })
  })

  it("Gỡ xuống → rời site, dữ liệu còn trong admin; không xoá được; Hiện lại → về site", async () => {
    expect(await publishPost(id, (data) => ({ ...data, status: "go_xuong" }))).toMatchObject({ ok: true, changedFields: ["status"] })
    expect(await sitePost("bai-moi-166")).toBeUndefined()
    const row = (await listPublishedBlogPosts(db)).find((p) => p.id === id)
    expect(row?.data).toMatchObject({ title: "Bài mới 166", status: "go_xuong" })
    // Ảnh vẫn đang được bài Gỡ xuống dùng.
    expect(await mediaUsageList(db, mediaId)).toHaveLength(1)

    const state = await loadEditState(db, blogPostEntity, id)
    await expect(remove(store, blogPostEntity, { id, expected: state.token, actor })).rejects.toThrow()
    expect(await db.select().from(s.blogPosts).where(eq(s.blogPosts.id, id))).toHaveLength(1)

    expect(await publishPost(id, (data) => ({ ...data, status: "dang_hien" }))).toMatchObject({ ok: true })
    expect(await sitePost("bai-moi-166")).toBeDefined()
  })

  it("đổi đường dẫn bài đã xuất bản → link cũ chuyển sang link mới, đổi hai lần vẫn một bước (#165)", async () => {
    expect(await publishPost(id, (data) => ({ ...data, slug: "duong-dan-khac" }))).toMatchObject({ ok: true })
    expect(await sitePost("duong-dan-khac")).toBeDefined()
    expect(await sitePost("bai-moi-166")).toBeUndefined()
    expect(await readRedirects(db)).toEqual({ "/blog/bai-moi-166": "/blog/duong-dan-khac" })
    expect(await publishPost(id, (data) => ({ ...data, slug: "duong-dan-cuoi" }))).toMatchObject({ ok: true })
    expect(await readRedirects(db)).toEqual({ "/blog/bai-moi-166": "/blog/duong-dan-cuoi", "/blog/duong-dan-khac": "/blog/duong-dan-cuoi" })
    expect(await publishPost(id, (data) => ({ ...data, slug: "bai-moi-166" }))).toMatchObject({ ok: true })
    expect(await readRedirects(db)).toEqual({ "/blog/duong-dan-cuoi": "/blog/bai-moi-166", "/blog/duong-dan-khac": "/blog/bai-moi-166" })
    await db.delete(s.redirects)
  })

  it("bài chưa từng Xuất bản: xoá được nháp", async () => {
    const draftId = randomUUID()
    await saveDraft(store, blogPostEntity, { id: draftId, data: { ...EMPTY_BLOG_POST, title: "Nháp" }, expected: fresh, actor })
    const state = await loadEditState(db, blogPostEntity, draftId)
    expect(await remove(store, blogPostEntity, { id: draftId, expected: state.token, actor })).toEqual({ ok: true })
  })
})

describe("Ưu đãi hot chỉ cho chuyên mục Ưu đãi", () => {
  it("schema báo lỗi ở form; trigger DB vẫn chặn khi đi vòng qua schema", async () => {
    const [post] = await db
      .select({ id: s.blogPosts.id })
      .from(s.blogPosts)
      .innerJoin(s.blogCategories, eq(s.blogCategories.id, s.blogPosts.categoryId))
      .where(eq(s.blogCategories.slug, "tin-tuc"))
      .limit(1)
    expect(await publishPost(post.id, (data) => ({ ...data, hotOffer: true }))).toMatchObject({
      ok: false,
      reason: "invalid",
      errors: { hotOffer: HOT_OFFER_ONLY_UU_DAI },
    })

    // Bỏ qua schema (vd dữ liệu cũ): lỗi trigger được đổi thành lỗi ở trường hotOffer.
    const loose = { ...blogPostEntity, publishSchema: blogPostEntity.draftSchema }
    const state = await loadEditState(db, blogPostEntity, post.id)
    const result = await publish(store, loose as typeof blogPostEntity, { id: post.id, data: { ...state.published!, hotOffer: true }, expected: state.token, actor })
    expect(result).toMatchObject({ ok: false, errors: { hotOffer: HOT_OFFER_ONLY_UU_DAI } })
  })
})

describe("Xem trước", () => {
  it("nháp sửa tiêu đề, hashtag, Gỡ xuống chỉ hiện khi xem trước", async () => {
    const [first] = (await readBlog(db)).blogPosts
    const [second] = (await readBlog(db)).blogPosts.slice(1)
    const id1 = await postId(first.slug)
    const id2 = await postId(second.slug)
    const s1 = await loadEditState(db, blogPostEntity, id1)
    const s2 = await loadEditState(db, blogPostEntity, id2)
    await saveDraft(store, blogPostEntity, { id: id1, data: { ...s1.published!, title: "Tiêu đề NHÁP", hashtags: ["nhap166"] }, expected: s1.token, actor })
    await saveDraft(store, blogPostEntity, { id: id2, data: { ...s2.published!, status: "go_xuong" }, expected: s2.token, actor })

    expect((await sitePost(first.slug))?.title).toBe(first.title)
    const preview = await readBlog(db, await readPreviewDrafts(db))
    expect(preview.blogPosts.find((p) => p.slug === first.slug)).toMatchObject({ title: "Tiêu đề NHÁP", hashtags: ["nhap166"] })
    expect(preview.blogPosts.some((p) => p.slug === second.slug)).toBe(false)
    await db.delete(s.drafts).where(eq(s.drafts.entityType, "blog-post"))
  })
})
