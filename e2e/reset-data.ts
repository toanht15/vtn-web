// Dọn dữ liệu E2E TRƯỚC mỗi lượt chạy (#200). `test.afterAll` của từng spec chỉ dọn khi spec chạy tới cuối: lượt bị
// giết (Ctrl-C, timeout, máy tải nặng) để lại khoá / bài / đợt / nháp E2E trong DB và kéo lượt sau lỗi theo
// (vd đợt `E2E1` còn sót làm admin-courses.spec đỏ). Hàm này đưa DB về đúng trạng thái E2E cần, dù lượt trước chết ở đâu.
//
// Quy ước nhận diện dữ liệu E2E (AGENTS.md → E2E) — spec mới phải theo:
// - Mục tạo mới có **slug chứa `e2e`** (khoá, bài viết, nhật ký, trường, danh mục, hashtag) và đường dẫn chuyển hướng
//   chứa `e2e`.
// - Đợt tạo thêm có **mã bắt đầu bằng `E2E`**.
// - Ảnh upload có **tên file bắt đầu bằng `e2e-`**.
// - Lead có **họ tên chứa `E2E`**.
// - Người dùng có **email `e2e-…@vtn.test`** (Quản trị viên E2E được giữ, global-setup tạo lại nếu thiếu).
// - Mục của seed bị test sửa (tóm tắt khoá, banner, FAQ, Thông tin công ty…) được trả lại bằng chính seed.
// - Mọi bản nháp do người dùng E2E lưu bị xoá.
//
// Chỉ đụng tới những dòng trên: chạy trên DB dev (`.env`) không mất nội dung khác — trừ nội dung của seed, vốn đã
// phải đúng như `lib/data` thì E2E mới qua (playwright.config.ts → E2E cần DB đã seed).
import { and, eq, ilike, inArray, like, ne, or } from "drizzle-orm"

import type { Db } from "@/lib/db/client"
import { contentFromFiles } from "@/lib/db/content"
import * as s from "@/lib/db/schema"
import { seedContent } from "@/lib/db/seed"

import { E2E_ADMIN } from "./helpers"

const slugIsE2e = (column: Parameters<typeof ilike>[0]) => ilike(column, "%e2e%")

export type ResetSummary = Record<string, number>

export async function resetE2eData(db: Db): Promise<ResetSummary> {
  const summary: ResetSummary = {}
  const count = (name: string, rows: unknown[]) => {
    if (rows.length) summary[name] = rows.length
  }

  await db.transaction(async (tx) => {
    const e2eUsers = await tx.select({ id: s.users.id }).from(s.users).where(like(s.users.email, "e2e-%@vtn.test"))
    const e2eUserIds = e2eUsers.map((u) => u.id)

    if (e2eUserIds.length) {
      count("bản nháp", await tx.delete(s.drafts).where(inArray(s.drafts.updatedBy, e2eUserIds)).returning({ id: s.drafts.entityId }))
    }

    // Lead của test (admin-leads, lead-email): việc outbox và dòng nhật ký của chúng.
    const leads = await tx.select({ id: s.leads.id }).from(s.leads).where(like(s.leads.name, "%E2E%"))
    if (leads.length) {
      const ids = leads.map((l) => l.id)
      await tx.delete(s.outbox).where(or(...ids.map((id) => like(s.outbox.dedupeKey, `%:${id}`))))
      await tx.delete(s.auditLog).where(and(eq(s.auditLog.entityType, "lead"), inArray(s.auditLog.entityId, ids)))
      count("Lead", await tx.delete(s.leads).where(inArray(s.leads.id, ids)).returning({ id: s.leads.id }))
    }

    // Mục tạo mới, theo thứ tự khoá ngoại (nhật ký → bài → khoá → trường / danh mục).
    const journal = await tx.delete(s.classJournalEntries).where(slugIsE2e(s.classJournalEntries.slug)).returning({ id: s.classJournalEntries.id })
    const posts = await tx.delete(s.blogPosts).where(slugIsE2e(s.blogPosts.slug)).returning({ id: s.blogPosts.id })
    const courses = await tx.delete(s.courses).where(slugIsE2e(s.courses.slug)).returning({ id: s.courses.id })
    const universities = await tx.delete(s.universities).where(slugIsE2e(s.universities.slug)).returning({ id: s.universities.id })
    const categories = await tx.delete(s.categories).where(slugIsE2e(s.categories.slug)).returning({ id: s.categories.id })
    count("nhật ký", journal)
    count("bài viết", posts)
    count("khoá học", courses)
    count("trường", universities)
    count("danh mục", categories)
    count("hashtag", await tx.delete(s.hashtags).where(slugIsE2e(s.hashtags.slug)).returning({ id: s.hashtags.id }))
    count(
      "chuyển hướng",
      await tx
        .delete(s.redirects)
        .where(or(slugIsE2e(s.redirects.fromPath), slugIsE2e(s.redirects.toPath)))
        .returning({ from: s.redirects.fromPath }),
    )
    // Đợt E2E thêm vào khoá của seed (admin-courses.spec: đợt `E2E1`).
    count("đợt", await tx.delete(s.cohorts).where(like(s.cohorts.code, "E2E%")).returning({ id: s.cohorts.id }))

    // Dấu vết của mục đã xoá: nơi dùng ảnh, Lịch sử. Nhật ký hoạt động giữ lại (chỉ là dòng chữ).
    const gone = [...journal, ...posts, ...courses, ...universities, ...categories].map((r) => r.id)
    if (gone.length) {
      await tx.delete(s.mediaUsages).where(inArray(s.mediaUsages.entityId, gone))
      await tx.delete(s.revisions).where(inArray(s.revisions.entityId, gone))
    }

    // Người dùng E2E (admin-users, admin-settings) — phiên đăng nhập, tài khoản đi theo (cascade).
    count(
      "người dùng",
      await tx
        .delete(s.users)
        .where(and(like(s.users.email, "e2e-%@vtn.test"), ne(s.users.email, E2E_ADMIN.email)))
        .returning({ id: s.users.id }),
    )
  })

  // Trả mục của seed về như file (tóm tắt khoá, banner, FAQ, Thông tin công ty, cảm nhận học viên…). Seed không đổi
  // trạng thái Ngừng tuyển của khoá — global-setup tự đặt.
  await seedContent(db, contentFromFiles())

  // Ảnh upload của test: sau seed không còn mục nào của seed trỏ tới chúng. Ảnh nào vẫn còn được dùng (một mục không
  // theo quy ước) thì để lại, không làm hỏng khoá ngoại.
  await db.transaction(async (tx) => {
    const media = await tx.select({ id: s.media.id }).from(s.media).where(like(s.media.filename, "e2e-%"))
    if (!media.length) return
    const ids = media.map((m) => m.id)
    const used = await tx
      .selectDistinct({ id: s.mediaUsages.mediaId })
      .from(s.mediaUsages)
      .where(inArray(s.mediaUsages.mediaId, ids))
    const usedIds = used.map((u) => u.id)
    const free = usedIds.length ? ids.filter((id) => !usedIds.includes(id)) : ids
    if (usedIds.length) console.warn(`E2E: ${usedIds.length} ảnh e2e-* vẫn đang được dùng, không xoá`)
    if (free.length) {
      count("ảnh", await tx.delete(s.media).where(inArray(s.media.id, free)).returning({ id: s.media.id }))
    }
  })

  return summary
}
