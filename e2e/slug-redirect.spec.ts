import { randomUUID } from "node:crypto"
import { existsSync } from "node:fs"

import { eq, or, sql } from "drizzle-orm"

import { COURSE_FIELDS } from "@/lib/admin/entities/course-schema"
import { coursePath } from "@/lib/course-catalog"
import { createDb, databaseUrlFromEnv } from "@/lib/db/client"
import * as s from "@/lib/db/schema"

import { expect, test } from "./fixtures"
import { expectRedirect, openAdmin, publishConfirmed } from "./helpers"

// Đổi slug tự tạo chuyển hướng (#165), phía Khoá học: đổi đường dẫn ở Trang quản trị → Xuất bản → link cũ 308
// sang link mới; đổi lần hai → link đầu đi thẳng tới link cuối; đổi về slug đầu → slug đó lại có trang (200),
// không vòng. (Bài viết: e2e/admin-blog.spec.ts.)
//
// Khoá dùng ở đây là bản sao một khoá seed, thêm thẳng vào DB với trạng thái Ngừng tuyển và đường dẫn riêng
// mỗi lần chạy: trang /khoa-hoc/<slug> vẫn mở được (ADR-0011) nhưng khoá không vào danh mục, Ô tìm kiếm hay
// sitemap — các spec khác chạy song song không thấy nó. Cuối spec xoá khoá + chuyển hướng của nó.
test.describe.configure({ mode: "serial" })

const stamp = Date.now().toString(36)
const slug = `e2e-chuyen-huong-${stamp}`
const title = `Khoá chuyển hướng E2E ${stamp}`
const id = randomUUID()
// Nhật ký lớp học trỏ tới khoá này (#219). Ngày thật cũ để luôn đứng cuối Bảng tin, không chen vào "Lớp học gần đây".
const cohortId = randomUUID()
const cohortCode = "E2E219"
const journalSlug = `e2e-nhat-ky-${stamp}`
const journalPath = `/lop-hoc-thuc-te/${journalSlug}`

function testDb() {
  if (existsSync(".env")) process.loadEnvFile(".env")
  return createDb(databaseUrlFromEnv())
}

test.beforeAll(async () => {
  const { db, close } = testDb()
  try {
    const [source] = await db.select().from(s.courses).where(eq(s.courses.slug, "quan-tri-nhan-su"))
    await db.insert(s.courses).values({
      ...source,
      id,
      slug,
      title,
      status: "ngung_tuyen",
      featured: false,
      position: sql`(select coalesce(max(${s.courses.position}), -1) + 1 from ${s.courses})`,
    })
    await db.insert(s.cohorts).values({ id: cohortId, courseId: id, code: cohortCode, startDate: "2020-01-01", sessionCount: 1, schedule: "T7", position: 0 })
    await db.insert(s.classJournalEntries).values({
      slug: journalSlug,
      type: "Bế giảng",
      courseId: id,
      cohortId,
      date: "2020-01-02",
      place: "TP.HCM",
      mode: "Trực tiếp",
      students: 1,
      certificate: "Chứng chỉ",
      title: `Nhật ký E2E ${stamp}`,
      body: "Nội dung.",
      position: sql`(select coalesce(max(${s.classJournalEntries.position}), -1) + 1 from ${s.classJournalEntries})`,
    })
  } finally {
    await close()
  }
})

test.afterAll(async () => {
  const { db, close } = testDb()
  try {
    const prefix = `${coursePath(slug)}%`
    await db.delete(s.redirects).where(or(sql`${s.redirects.fromPath} like ${prefix}`, sql`${s.redirects.toPath} like ${prefix}`))
    await db.delete(s.classJournalEntries).where(eq(s.classJournalEntries.slug, journalSlug))
    await db.delete(s.courses).where(eq(s.courses.id, id))
  } finally {
    await close()
  }
})

test("đổi đường dẫn khoá → link cũ 308 sang link mới; đổi hai lần vẫn một bước; đổi về thì không vòng", async ({ page }) => {
  const [second, third] = [`${slug}-2`, `${slug}-3`]
  await openAdmin(page, "Khoá học", title)
  const slugInput = page.getByLabel(COURSE_FIELDS.slug)
  await expect(slugInput).toBeEditable()

  // 1. Đổi lần một: gợi ý nói trước link nào sẽ chuyển sang đâu.
  await slugInput.fill(second)
  await expect(page.getByText(`Khi Xuất bản, link cũ ${coursePath(slug)} tự chuyển sang ${coursePath(second)}.`)).toBeVisible()
  await publishConfirmed(page, COURSE_FIELDS.slug)
  await expectRedirect(page, coursePath(slug), coursePath(second))
  expect((await page.request.get(coursePath(second))).status()).toBe(200)

  // 2. Đổi lần hai: cả hai link cũ đi thẳng tới link cuối (không A→B→C).
  await slugInput.fill(third)
  await publishConfirmed(page, COURSE_FIELDS.slug)
  await expectRedirect(page, coursePath(second), coursePath(third))
  await expectRedirect(page, coursePath(slug), coursePath(third))
  // Link cũ dạng /khoa-hoc?course=<slug> (ADR-0002) cũng đi thẳng tới link cuối.
  await expectRedirect(page, `/khoa-hoc?course=${slug}`, coursePath(third))

  // 3. Đổi về slug đầu: slug đó lại có trang, hai slug sau chuyển về nó — không vòng.
  await slugInput.fill(slug)
  await publishConfirmed(page, COURSE_FIELDS.slug)
  await expectRedirect(page, coursePath(third), coursePath(slug))
  await expectRedirect(page, coursePath(second), coursePath(slug))
  const response = await page.goto(coursePath(second))
  expect(response?.status()).toBe(200)
  await expect(page).toHaveURL(coursePath(slug))
  await expect(page.getByRole("heading", { level: 1 })).toContainText(title)
})

test("đổi đường dẫn khoá và mã đợt → Nhật ký lớp học hiện dữ liệu mới ngay sau Xuất bản (#219)", async ({ page }) => {
  const moved = `${slug}-nhat-ky`
  const newCode = `${cohortCode}B`
  const courseRow = page.getByRole("row", { name: /^Khoá / })
  const courseLink = page.getByRole("link", { name: "Xem khoá học" })

  // Mở trước một lần để trang nhật ký nằm trong cache với dữ liệu cũ.
  await page.goto(journalPath)
  await expect(courseRow).toContainText(title)
  await expect(courseRow).toContainText(cohortCode)
  await expect(courseLink).toHaveAttribute("href", coursePath(slug))

  await openAdmin(page, "Khoá học", title)
  await page.getByLabel(COURSE_FIELDS.slug).fill(moved)
  await publishConfirmed(page, COURSE_FIELDS.slug)
  await page.goto(journalPath)
  await expect(courseRow).toContainText(title)
  await expect(courseLink).toHaveAttribute("href", coursePath(moved))

  await openAdmin(page, "Khoá học", title)
  await page.getByRole("tab", { name: /^Đợt/ }).click()
  await page.getByRole("textbox", { name: /Mã đợt/ }).fill(newCode)
  await publishConfirmed(page, COURSE_FIELDS.cohorts)
  await page.goto(journalPath)
  await expect(courseRow).toContainText(newCode)
})
