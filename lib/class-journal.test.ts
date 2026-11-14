import { describe, expect, it } from "vitest"

import type { ClassJournalEntry, StudentReview } from "@/lib/types"
import { journalCourseFilters, journalEventSchema, journalFeed, photoAlbums, publishedReviews, relatedJournal } from "@/lib/class-journal"

function entry(slug: string, courseSlug: string, date: string): ClassJournalEntry {
  return {
    slug,
    type: "Bế giảng",
    courseSlug,
    cohortCode: "K1",
    date,
    place: "",
    mode: "",
    students: 0,
    certificate: "",
    title: slug,
    body: "",
    photos: [],
  }
}

const entries = [entry("a", "van-thu", "2026-09-01"), entry("b", "nvsp", "2026-10-01"), entry("c", "van-thu", "2026-10-20")]

describe("journalFeed — Bảng tin Lớp học thực tế", () => {
  it("mới nhất trước", () => {
    expect(journalFeed(entries).map((item) => item.slug)).toEqual(["c", "b", "a"])
  })

  it("lọc theo khoá", () => {
    expect(journalFeed(entries, "van-thu").map((item) => item.slug)).toEqual(["c", "a"])
  })
})

describe("journalCourseFilters — nút lọc theo khoá", () => {
  it("mỗi khoá có nhật ký một nút, kèm số bài, theo thứ tự xuất hiện mới nhất", () => {
    expect(journalCourseFilters(entries)).toEqual([
      { courseSlug: "van-thu", count: 2 },
      { courseSlug: "nvsp", count: 1 },
    ])
  })
})

describe("relatedJournal — 2 bài liên quan", () => {
  it("cùng khoá trước, rồi bài mới nhất; không gồm chính bài đó", () => {
    expect(relatedJournal(entries[0], entries).map((item) => item.slug)).toEqual(["c", "b"])
  })
})

describe("journalEventSchema — schema.org Event cho Google", () => {
  it("điền đúng dữ liệu bài", () => {
    const schema = journalEventSchema(
      { ...entries[1], title: "Trao chứng chỉ NVSP", place: "TP. Hồ Chí Minh", mode: "Trực tiếp", students: 38, photos: ["/a.jpg"] },
      { courseTitle: "Nghiệp vụ sư phạm", siteUrl: "https://www.viettinhnguyen.vn" },
    )
    expect(schema).toMatchObject({
      "@context": "https://schema.org",
      "@type": "Event",
      name: "Trao chứng chỉ NVSP",
      startDate: "2026-10-01",
      eventStatus: "https://schema.org/EventScheduled",
      location: { "@type": "Place", name: "TP. Hồ Chí Minh" },
      image: ["https://www.viettinhnguyen.vn/a.jpg"],
      organizer: { "@type": "Organization", name: "Việt Tinh Nguyên" },
      about: "Nghiệp vụ sư phạm",
    })
  })

  it("lớp trực tuyến dùng VirtualLocation", () => {
    const schema = journalEventSchema({ ...entries[0], mode: "Trực tuyến qua Google Meet" }, { courseTitle: "", siteUrl: "https://x.vn" })
    expect(schema.eventAttendanceMode).toBe("https://schema.org/OnlineEventAttendanceMode")
    expect(schema.location).toMatchObject({ "@type": "VirtualLocation" })
  })
})

describe("photoAlbums — Thư viện ảnh là cách nhóm ảnh của các nhật ký", () => {
  const withPhotos = [
    { ...entries[0], photos: ["/1.jpg", "/2.jpg"] },
    { ...entries[1], photos: ["/3.jpg"] },
    { ...entries[2], photos: ["/4.jpg"] },
  ]

  it("theo khoá: gom ảnh mọi bài của khoá, khoá có bài mới nhất trước", () => {
    expect(photoAlbums(withPhotos, "course")).toEqual([
      { key: "van-thu", photos: ["/4.jpg", "/1.jpg", "/2.jpg"] },
      { key: "nvsp", photos: ["/3.jpg"] },
    ])
  })

  it("theo tháng: khoá album là YYYY-MM, tháng mới nhất trước", () => {
    expect(photoAlbums(withPhotos, "month").map((album) => [album.key, album.photos.length])).toEqual([
      ["2026-10", 2],
      ["2026-09", 2],
    ])
  })
})

describe("publishedReviews — Cảm nhận học viên", () => {
  it("chỉ đăng khi học viên đồng ý, mới nhất trước", () => {
    const review = (name: string, date: string, consent: boolean): StudentReview => ({
      name, job: "", courseSlug: "", cohortCode: "", date, text: "", consent,
    })
    expect(publishedReviews([review("A", "2026-01-01", true), review("B", "2026-03-01", false), review("C", "2026-02-01", true)]).map((item) => item.name)).toEqual(["C", "A"])
  })
})
