import { randomUUID } from "node:crypto"

import { describe, expect, it } from "vitest"

import { validate } from "@/lib/admin-kit/publishing/data"
import { journalOverlay, overlayJournalPhotos, overlayReviews } from "@/lib/db/journal-entities"
import { classJournal, studentReviews } from "@/lib/site-data"

import { journalPhotoFieldLabel } from "./journal"
import { type JournalData, journalDraftSchema, journalPublishSchema, movePhoto, PHOTO_ALT_MISSING } from "./journal-schema"
import { CONSENT_MISSING, type ReviewData, reviewDraftSchema, reviewPublishSchema } from "./review-schema"

const COURSE = "3f2c1b8e-2c43-4c1e-9a43-0d6f5b0f2a11"
const COHORT = "6a1d1c33-0f0e-4f6f-8c9c-3b1e2f9d7a01"
const MEDIA = "8b0f0c11-1111-4a2b-9c3d-0e1f2a3b4c5d"

/** Nhật ký trong lib/data như dữ liệu form đọc từ DB (lib/admin/entities/journal.ts → toJournalData). */
const asData = (entry: (typeof classJournal)[number]): JournalData => ({
  slug: entry.slug,
  title: entry.title,
  type: entry.type,
  courseId: COURSE,
  cohortId: COHORT,
  date: entry.date,
  place: entry.place,
  mode: entry.mode,
  students: entry.students,
  certificate: entry.certificate,
  body: entry.body,
  status: "dang_hien",
  photos: entry.photos.map((path) => ({ path, alt: "" })),
})

describe("Nhật ký lớp học: schema Xuất bản", () => {
  it.each(classJournal.map((entry) => [entry.slug, entry] as const))("nhật ký seed %s qua được, không bị đổi", (_slug, entry) => {
    const data = asData(entry)
    expect(validate(journalPublishSchema, data)).toEqual({ ok: true, data })
  })

  it("nháp được thiếu trường; Xuất bản báo đúng ô", () => {
    const empty: JournalData = { ...asData(classJournal[0]), type: "", courseId: "", cohortId: "", photos: [], title: "" }
    expect(validate(journalDraftSchema, empty)).toMatchObject({ ok: true })
    expect(validate(journalPublishSchema, empty)).toMatchObject({
      ok: false,
      errors: { title: "Nhập tiêu đề nhật ký.", type: "Chọn loại nhật ký.", courseId: "Chọn khoá học.", cohortId: "Chọn đợt của khoá.", photos: "Chọn ít nhất một ảnh từ Thư viện ảnh." },
    })
  })

  it("một ảnh không được có hai lần; ảnh tĩnh phải là đường dẫn trong public/", () => {
    const data = asData(classJournal[0])
    expect(validate(journalPublishSchema, { ...data, photos: [{ mediaId: MEDIA, alt: "Lớp học" }, { mediaId: MEDIA, alt: "Lớp học" }] })).toMatchObject({
      ok: false,
      errors: { photos: expect.stringContaining("hai lần") },
    })
    expect(validate(journalDraftSchema, { ...data, photos: [{ path: "https://evil.example/a.jpg", alt: "" }] })).toMatchObject({ ok: false })
  })

  it("ảnh Thư viện phải có alt riêng khi Xuất bản — lỗi ở đúng ảnh; ảnh seed (ảnh tĩnh) được để trống", () => {
    const data = asData(classJournal[0])
    const other = "9c1f0c11-2222-4a2b-9c3d-0e1f2a3b4c5d"
    const photos = [{ path: "/class/a.webp", alt: "" }, { mediaId: MEDIA, alt: "Học viên nhận chứng chỉ" }, { mediaId: other, alt: "   " }]
    expect(validate(journalDraftSchema, { ...data, photos })).toMatchObject({ ok: true })
    const result = validate(journalPublishSchema, { ...data, photos })
    expect(result).toMatchObject({ ok: false, errors: { photos: PHOTO_ALT_MISSING, "photos.2.alt": PHOTO_ALT_MISSING } })
    expect(result.ok ? [] : Object.keys(result.errors)).not.toContain("photos.1.alt")

    const fixed = [photos[0], photos[1], { mediaId: other, alt: "  Cả lớp chụp ảnh  " }]
    expect(validate(journalPublishSchema, { ...data, photos: fixed })).toMatchObject({ ok: true, data: { photos: [photos[0], photos[1], { mediaId: other, alt: "Cả lớp chụp ảnh" }] } })
  })

  it("Gỡ xuống: trạng thái chỉ nhận dang_hien / go_xuong", () => {
    const data = asData(classJournal[0])
    expect(validate(journalPublishSchema, { ...data, status: "go_xuong" })).toMatchObject({ ok: true })
    expect(validate(journalDraftSchema, { ...data, status: "xoa" })).toMatchObject({ ok: false })
  })
})

describe("Cảm nhận học viên: chỉ Xuất bản khi đã đồng ý", () => {
  const asReview = (review: (typeof studentReviews)[number]): ReviewData => ({
    name: review.name,
    job: review.job,
    courseId: COURSE,
    cohortId: COHORT,
    date: review.date,
    text: review.text,
    consent: review.consent,
  })

  it.each(studentReviews.map((review) => [review.name, review] as const))("cảm nhận seed của %s qua được", (_name, review) => {
    const data = asReview(review)
    expect(validate(reviewPublishSchema, data)).toEqual({ ok: true, data })
  })

  it("chưa đồng ý: Lưu nháp được, Xuất bản báo lỗi ở ô đồng ý", () => {
    const data = { ...asReview(studentReviews[0]), consent: false }
    expect(validate(reviewDraftSchema, data)).toMatchObject({ ok: true })
    expect(validate(reviewPublishSchema, data)).toEqual({ ok: false, errors: { consent: CONSENT_MISSING } })
  })
})

describe("bộ ảnh: đổi thứ tự", () => {
  it("movePhoto chuyển một ảnh tới vị trí mới, không đổi mảng gốc", () => {
    const list = ["a", "b", "c", "d"]
    expect(movePhoto(list, 0, 2)).toEqual(["b", "c", "a", "d"])
    expect(movePhoto(list, 3, 0)).toEqual(["d", "a", "b", "c"])
    expect(movePhoto(list, 1, 1)).toEqual(list)
    expect(movePhoto(list, 5, 0)).toEqual(list)
    expect(list).toEqual(["a", "b", "c", "d"])
  })

  it("nhãn nơi dùng ảnh ở Thư viện ảnh", () => {
    expect(journalPhotoFieldLabel("photos.0")).toBe("Ảnh 1 của bộ ảnh")
    expect(journalPhotoFieldLabel("photos.12")).toBe("Ảnh 13 của bộ ảnh")
    expect(journalPhotoFieldLabel("khac")).toBe("khac")
  })
})

describe("Xem trước: chồng nháp", () => {
  const entryId = randomUUID()
  const draft = (data: Record<string, unknown>, entityType = "journal", entityId = entryId) => ({ entityType, entityId, data })

  it("nhật ký: thiếu đường dẫn / loại / đợt → bỏ qua; đủ → thay dòng", () => {
    expect(journalOverlay.toRow({ slug: "a", title: "T", type: "", courseId: COURSE, cohortId: COHORT, date: "2026-01-01" }, undefined)).toBeNull()
    expect(journalOverlay.toRow({ slug: "a", title: "T", type: "Bế giảng", courseId: COURSE, cohortId: "", date: "2026-01-01" }, undefined)).toBeNull()
    expect(
      journalOverlay.toRow({ slug: "a", title: " T ", type: "Bế giảng", courseId: COURSE, cohortId: COHORT, date: "2026-01-01", students: 5 }, undefined),
    ).toMatchObject({ slug: "a", title: "T", type: "Bế giảng", students: 5, place: "", body: "", status: "dang_hien" })
    expect(
      journalOverlay.toRow({ slug: "a", title: "T", type: "Bế giảng", courseId: COURSE, cohortId: COHORT, date: "2026-01-01", status: "go_xuong" }, undefined),
    ).toMatchObject({ status: "go_xuong" })
  })

  it("bộ ảnh trong nháp thay toàn bộ ảnh của nhật ký đó, đúng thứ tự; ảnh sai hình dạng bị bỏ", () => {
    const other = randomUUID()
    const rows = [
      { id: "1", entryId, src: "/home/a.webp", mediaId: null, alt: "", position: 0 },
      { id: "2", entryId: other, src: "/home/b.webp", mediaId: null, alt: "", position: 0 },
    ]
    // Nháp cũ (trước #197) chưa có alt → alt trống.
    const result = overlayJournalPhotos(rows, [draft({ photos: [{ mediaId: MEDIA, alt: " Cả lớp " }, { path: "//evil" }, { path: "/home/c.webp" }] })])
    expect(result.filter((r) => r.entryId === entryId).map((r) => [r.mediaId ?? r.src, r.alt, r.position])).toEqual([
      [MEDIA, "Cả lớp", 0],
      ["/home/c.webp", "", 1],
    ])
    expect(result.filter((r) => r.entryId === other)).toEqual([rows[1]])
  })

  it("cảm nhận: nháp chưa đồng ý không hiện; nháp đã đồng ý thay hoặc thêm", () => {
    const base = { name: "Chị A", job: "GV", courseId: COURSE, cohortId: COHORT, date: "2026-01-01", text: "Hay", consent: true, position: 0 }
    const rows = [{ ...base, id: entryId }]
    expect(overlayReviews(rows, [draft({ ...base, text: "Sửa", consent: false }, "review")])).toEqual(rows)
    expect(overlayReviews(rows, [draft({ ...base, text: "Sửa" }, "review")])[0].text).toBe("Sửa")
    const added = overlayReviews(rows, [draft({ ...base, name: "Anh B" }, "review", randomUUID())])
    expect(added.map((r) => [r.name, r.position])).toEqual([
      ["Chị A", 0],
      ["Anh B", 1],
    ])
  })
})
