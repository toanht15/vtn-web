import { describe, expect, it } from "vitest"

import type { BlogPost, ClassJournalEntry, Course } from "@/lib/types"
import { buildSearchIndex, normalizeVietnamese, resolveSubmit, searchSite, type SiteSearchData } from "@/lib/site-search"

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

// Ô tìm kiếm chạy trên chỉ mục rút gọn do server dựng (#124) — test đi qua đúng đường đó.
const search = (query: string, source: SiteSearchData) => searchSite(query, buildSearchIndex(source))
const submit = (query: string, source: SiteSearchData) => resolveSubmit(query, buildSearchIndex(source))

describe("searchSite — nhóm Khoá học", () => {
  it("khớp theo tên khoá, không phân biệt dấu", () => {
    expect(search("van thu", data).courses.map((item) => item.slug)).toEqual(["van-thu"])
  })
  it("không khớp theo mô tả hay tên trường — chỉ tên khoá", () => {
    expect(search("giao vien", data).courses).toEqual([])
    expect(search("nhan van", data).courses).toEqual([])
  })

  it("dưới 2 ký tự thì chưa gợi ý", () => {
    expect(search("v", data).courses).toEqual([])
  })

  it("từ ≤ 3 ký tự phải trùng nguyên âm tiết", () => {
    // "ho" không được khớp vào giữa "hoc" hay "chinh"
    expect(search("ho", data).courses).toEqual([])
    // "ly" là nguyên âm tiết trong "tâm lý"
    expect(search("ly", data).courses.map((item) => item.slug)).toEqual(["tam-ly"])
  })

  it("từ dài hơn 3 ký tự khớp đầu âm tiết", () => {
    expect(search("nghie", data).courses.map((item) => item.slug)).toEqual(["van-thu", "nvsp", "ke-toan"])
  })

  it("bỏ từ hỏi: câu tự nhiên vẫn ra đúng khoá", () => {
    expect(search("học phí khoá văn thư bao nhiêu", data).courses[0]?.slug).toBe("van-thu")
  })

  it("hiểu viết tắt NVSP, KTT, TLHD", () => {
    expect(search("NVSP", data).courses.map((item) => item.slug)).toEqual(["nvsp"])
    expect(search("ktt", data).courses.map((item) => item.slug)).toEqual(["ke-toan"])
    expect(search("tlhd", data).courses.map((item) => item.slug)).toEqual(["tam-ly"])
  })

  // #217: dạng đầy đủ của chữ viết tắt cộng thêm từ đệm từng đẩy ngưỡng 60% vượt số từ có trong tên khoá.
  it("viết tắt trong câu dài vẫn ra khoá", () => {
    expect(search("NVSP học online được không", data).courses.map((item) => item.slug)).toEqual(["nvsp"])
    expect(search("lớp KTT buổi tối học online giá rẻ", data).courses.map((item) => item.slug)).toEqual(["ke-toan"])
    expect(search("TLHD học online buổi tối được không", data).courses.map((item) => item.slug)).toEqual(["tam-ly"])
  })

  it("viết tắt kèm từ có trong tên khoá: khoá khớp nhiều từ hơn xếp trước", () => {
    const nvsp = [course("chung", "Nghiệp vụ Sư phạm"), course("mam-non", "Nghiệp vụ Sư phạm Mầm non")]
    expect(search("nvsp mầm non", { ...data, courses: nvsp }).courses.map((item) => item.slug)).toEqual(["mam-non", "chung"])
  })

  it("tối đa 5 khoá, khoá chứa nguyên cụm đã gõ xếp trước", () => {
    const many = Array.from({ length: 7 }, (_, i) => course(`k${i}`, `Bồi dưỡng nghiệp vụ ${i}`))
    const ranked = [course("a", "Nghiệp vụ khác bồi dưỡng"), course("b", "Bồi dưỡng nghiệp vụ chuyên sâu")]
    expect(search("boi duong", { ...data, courses: many }).courses).toHaveLength(5)
    expect(search("boi duong nghiep", { ...data, courses: ranked }).courses.map((item) => item.slug)).toEqual(["b", "a"])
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
    const found = search("van thu", { ...data, posts }).posts.map((item) => item.slug)
    expect(found).toHaveLength(3)
    expect(found).not.toContain("hoi-thao")
  })

  it("khớp theo tên chuyên mục", () => {
    expect(search("uu dai", { ...data, posts }).posts.map((item) => item.slug)).toEqual(["giam-gia"])
  })

  it("không có bài nào khớp → nhóm rỗng (dropdown ẩn nhóm)", () => {
    expect(search("tin hoc", { ...data, posts }).posts).toEqual([])
  })
})

describe("resolveSubmit — Enter / kính lúp (CONTEXT.md → Ô tìm kiếm)", () => {
  it("chữ đã gõ trùng chính xác tên một khoá (bỏ qua dấu/hoa) → tới khoá đó", () => {
    expect(submit("nghiep vu VAN THU – luu tru", data)).toEqual({ type: "course", slug: "van-thu" })
  })

  it("chỉ khớp một phần (dù có gợi ý) → hỏi Trợ lý AI với nguyên văn đã gõ", () => {
    expect(submit("văn thư", data)).toEqual({ type: "ask", question: "văn thư" })
  })

  it("ô trống → không làm gì", () => {
    expect(submit("   ", data)).toEqual({ type: "none" })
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
    const found = search("be giang", { ...data, posts, journal }).posts
    expect(found).toEqual([
      expect.objectContaining({ kind: "journal", slug: "be-giang-van-thu-k37", label: "Lớp học thực tế", href: "/lop-hoc-thuc-te/be-giang-van-thu-k37" }),
    ])
  })

  it("bài blog và nhật ký chung một nhóm, tối đa 3", () => {
    const many = Array.from({ length: 3 }, (_, i) => ({ ...journal[0], slug: `j${i}`, title: `Văn thư buổi ${i}` }))
    const found = search("van thu", { ...data, posts, journal: many }).posts
    expect(found).toHaveLength(3)
    expect(found.map((item) => item.kind)).toContain("post")
  })
})

describe("buildSearchIndex — chỉ mục rút gọn gửi xuống trình duyệt (#124)", () => {
  const longMarkdown = "## Chương trình\n\n" + "Nội dung rất dài. ".repeat(200)
  const fullCourse = course("van-thu", "Nghiệp vụ Văn thư – Lưu trữ", {
    summary: "Tóm tắt",
    instructors: longMarkdown,
    info: longMarkdown,
    syllabus: longMarkdown,
    cohorts: [{ code: "K37", startDate: "2026-11-01", sessionCount: 14, schedule: "T2-4-6" }],
  })
  const fullPost: BlogPost = { ...post("lich-thi", "Lịch thi chứng chỉ văn thư", "uu-dai"), excerpt: "Trích", body: longMarkdown }
  const fullJournal: ClassJournalEntry = {
    slug: "be-giang-k37",
    type: "Bế giảng",
    courseSlug: "van-thu",
    cohortCode: "K37",
    date: "2026-10-18",
    place: "TP.HCM",
    mode: "Trực tiếp",
    students: 46,
    certificate: "",
    title: "Bế giảng lớp Văn thư khoá 37",
    body: longMarkdown,
    photos: ["/a.jpg"],
  }
  const index = buildSearchIndex({ courses: [fullCourse], posts: [fullPost], blogCategories, journal: [fullJournal] })

  it("khoá chỉ giữ slug + tên", () => {
    expect(index.courses).toEqual([{ slug: "van-thu", title: "Nghiệp vụ Văn thư – Lưu trữ" }])
  })

  it("bài viết và nhật ký chỉ giữ trường gợi ý cần: loại, slug, tiêu đề, nhãn, đường dẫn", () => {
    expect(index.articles).toEqual([
      { kind: "post", slug: "lich-thi", title: "Lịch thi chứng chỉ văn thư", label: "Ưu đãi", href: "/blog/lich-thi" },
      { kind: "journal", slug: "be-giang-k37", title: "Bế giảng lớp Văn thư khoá 37", label: "Lớp học thực tế", href: "/lop-hoc-thuc-te/be-giang-k37" },
    ])
  })

  it("không chứa trường Markdown dài nào", () => {
    const serialized = JSON.stringify(index)
    expect(serialized).not.toContain("Nội dung rất dài")
    for (const field of ["body", "info", "syllabus", "instructors", "excerpt", "summary", "cohorts", "photos"]) {
      expect(serialized).not.toContain(`"${field}"`)
    }
  })
})
