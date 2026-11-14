import { describe, expect, it } from "vitest"

import type { BlogPost, ClassJournalEntry, Course } from "@/lib/types"
import { normalizeVietnamese, resolveSubmit, searchSite } from "@/lib/site-search"

function course(slug: string, title: string, overrides: Partial<Course> = {}): Course {
  return {
    slug,
    title,
    categoryId: "van-thu",
    universityId: "nhan-van-hcm",
    summary: "",
    image: "",
    audience: "",
    certificate: "",
    instructors: "",
    info: "",
    syllabus: "",
    cohorts: [],
    ...overrides,
  }
}

const courses: Course[] = [
  course("van-thu", "Nghiệp vụ Văn thư – Lưu trữ"),
  course("nvsp", "Nghiệp vụ sư phạm các cấp"),
  course("tam-ly", "Tư vấn tâm lý học đường", { summary: "Khoá dành cho giáo viên" }),
  course("ke-toan", "Kế toán trưởng Hành chính sự nghiệp"),
]

function post(slug: string, title: string, categoryId = "tin-tuc"): BlogPost {
  return { slug, title, categoryId, excerpt: "", publishedAt: "2026-10-01", image: "", body: "" }
}

const blogCategories = [
  { id: "tin-tuc", label: "Tin tức" },
  { id: "uu-dai", label: "Ưu đãi" },
]

const data = { courses, posts: [] as BlogPost[], blogCategories }

describe("searchSite — nhóm Khoá học", () => {
  it("khớp theo tên khoá, không phân biệt dấu", () => {
    expect(searchSite("van thu", data).courses.map((item) => item.slug)).toEqual(["van-thu"])
  })
  it("không khớp theo mô tả hay tên trường — chỉ tên khoá", () => {
    expect(searchSite("giao vien", data).courses).toEqual([])
    expect(searchSite("nhan van", data).courses).toEqual([])
  })

  it("dưới 2 ký tự thì chưa gợi ý", () => {
    expect(searchSite("v", data).courses).toEqual([])
  })

  it("từ ≤ 3 ký tự phải trùng nguyên âm tiết", () => {
    // "ho" không được khớp vào giữa "hoc" hay "chinh"
    expect(searchSite("ho", data).courses).toEqual([])
    // "ly" là nguyên âm tiết trong "tâm lý"
    expect(searchSite("ly", data).courses.map((item) => item.slug)).toEqual(["tam-ly"])
  })

  it("từ dài hơn 3 ký tự khớp đầu âm tiết", () => {
    expect(searchSite("nghie", data).courses.map((item) => item.slug)).toEqual(["van-thu", "nvsp", "ke-toan"])
  })

  it("bỏ từ hỏi: câu tự nhiên vẫn ra đúng khoá", () => {
    expect(searchSite("học phí khoá văn thư bao nhiêu", data).courses[0]?.slug).toBe("van-thu")
  })

  it("hiểu viết tắt NVSP, KTT, TLHD", () => {
    expect(searchSite("NVSP", data).courses.map((item) => item.slug)).toEqual(["nvsp"])
    expect(searchSite("ktt", data).courses.map((item) => item.slug)).toEqual(["ke-toan"])
    expect(searchSite("tlhd", data).courses.map((item) => item.slug)).toEqual(["tam-ly"])
  })

  it("tối đa 5 khoá, khoá chứa nguyên cụm đã gõ xếp trước", () => {
    const many = Array.from({ length: 7 }, (_, i) => course(`k${i}`, `Bồi dưỡng nghiệp vụ ${i}`))
    const ranked = [course("a", "Nghiệp vụ khác bồi dưỡng"), course("b", "Bồi dưỡng nghiệp vụ chuyên sâu")]
    expect(searchSite("boi duong", { ...data, courses: many }).courses).toHaveLength(5)
    expect(searchSite("boi duong nghiep", { ...data, courses: ranked }).courses.map((item) => item.slug)).toEqual(["b", "a"])
  })
})

describe("searchSite — nhóm Bài viết & lớp học", () => {
  const posts = [
    post("lich-thi", "Lịch thi chứng chỉ văn thư tháng 12"),
    post("giam-gia", "Giảm 200k khi đăng ký nhóm", "uu-dai"),
    post("hoi-thao", "Hội thảo nghiệp vụ sư phạm"),
    post("van-thu-2", "Văn thư lưu trữ: 5 lỗi thường gặp"),
    post("van-thu-3", "Văn thư cần chứng chỉ gì?"),
  ]

  it("khớp theo tiêu đề bài, tối đa 3 bài", () => {
    const found = searchSite("van thu", { ...data, posts }).posts.map((item) => item.slug)
    expect(found).toHaveLength(3)
    expect(found).not.toContain("hoi-thao")
  })

  it("khớp theo tên chuyên mục", () => {
    expect(searchSite("uu dai", { ...data, posts }).posts.map((item) => item.slug)).toEqual(["giam-gia"])
  })

  it("không có bài nào khớp → nhóm rỗng (dropdown ẩn nhóm)", () => {
    expect(searchSite("tin hoc", { ...data, posts }).posts).toEqual([])
  })
})

describe("resolveSubmit — Enter / kính lúp (CONTEXT.md → Ô tìm kiếm)", () => {
  it("chữ đã gõ trùng chính xác tên một khoá (bỏ qua dấu/hoa) → tới khoá đó", () => {
    expect(resolveSubmit("nghiep vu VAN THU – luu tru", data)).toEqual({ type: "course", slug: "van-thu" })
  })

  it("chỉ khớp một phần (dù có gợi ý) → hỏi Trợ lý AI với nguyên văn đã gõ", () => {
    expect(resolveSubmit("văn thư", data)).toEqual({ type: "ask", question: "văn thư" })
  })

  it("ô trống → không làm gì", () => {
    expect(resolveSubmit("   ", data)).toEqual({ type: "none" })
  })
})

describe("normalizeVietnamese", () => {
  it("bỏ dấu, đổi đ thành d, lowercase, trim", () => {
    expect(normalizeVietnamese("  Đường Văn Thư  ")).toBe("duong van thu")
  })
})

describe("searchSite — Nhật ký lớp học trong nhóm \"Bài viết & lớp học\"", () => {
  const journal: ClassJournalEntry[] = [
    {
      slug: "be-giang-van-thu-k37",
      type: "Bế giảng",
      courseSlug: "van-thu",
      cohortCode: "K37",
      date: "2026-10-18",
      place: "",
      mode: "",
      students: 46,
      certificate: "",
      title: "Bế giảng lớp Văn thư khoá 37",
      body: "",
      photos: [],
    },
  ]
  const posts = [post("lich-thi", "Lịch thi chứng chỉ văn thư tháng 12")]

  it("bài nhật ký có nhãn nhỏ \"Lớp học thực tế\" và dẫn tới trang riêng của bài", () => {
    const found = searchSite("be giang", { ...data, posts, journal }).posts
    expect(found).toEqual([
      expect.objectContaining({ kind: "journal", slug: "be-giang-van-thu-k37", label: "Lớp học thực tế", href: "/lop-hoc-thuc-te/be-giang-van-thu-k37" }),
    ])
  })

  it("bài blog và nhật ký chung một nhóm, tối đa 3", () => {
    const many = Array.from({ length: 3 }, (_, i) => ({ ...journal[0], slug: `j${i}`, title: `Văn thư buổi ${i}` }))
    const found = searchSite("van thu", { ...data, posts, journal: many }).posts
    expect(found).toHaveLength(3)
    expect(found.map((item) => item.kind)).toContain("post")
  })
})
