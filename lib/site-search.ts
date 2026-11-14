import type { BlogCategory, BlogPost, Course } from "@/lib/types"

// Ô tìm kiếm (Site Search) — xem CONTEXT.md → Ô tìm kiếm.
// Luật khớp theo bản dựng v0.3 (chốt 25/10/2026). Hàm thuần, không phụ thuộc React/DOM.

/** Chuẩn hóa chuỗi tiếng Việt: bỏ dấu → đ/Đ thành d → lowercase → trim. */
export function normalizeVietnamese(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim()
}

export type SiteSearchData = {
  courses: Course[]
  posts: BlogPost[]
  blogCategories: BlogCategory[]
}

export type SiteSearchResults = {
  courses: Course[]
  posts: BlogPost[]
}

export const MAX_COURSE_RESULTS = 5
export const MAX_POST_RESULTS = 3

/** Viết tắt người dùng hay gõ → cụm đầy đủ (đã chuẩn hoá). */
const ABBREVIATIONS: Record<string, string> = {
  nvsp: "nghiep vu su pham",
  cdnn: "chuc danh nghe nghiep",
  ktt: "ke toan truong",
  tlhd: "tam ly hoc duong",
}

/** Từ hỏi / từ đệm bỏ qua, để câu như "học phí khoá văn thư bao nhiêu" vẫn ra khoá Văn thư. */
const QUESTION_WORDS = new Set(
  "phi khoa bao nhieu gi nao the la co khong toi muon can hoi ve cho cua va voi dau khi thi duoc mot cac nhung trong tim hieu them".split(" "),
)

const expand = (text: string) => text.replace(/\b(nvsp|cdnn|ktt|tlhd)\b/g, (abbr) => `${abbr} ${ABBREVIATIONS[abbr]}`)
const tokens = (text: string) => text.split(/[^a-z0-9&]+/).filter(Boolean)

/** Từ ≤ 3 ký tự phải trùng nguyên âm tiết; từ dài hơn khớp đầu âm tiết. */
const tokenHit = (haystack: string[], word: string) =>
  word.length <= 3 ? haystack.includes(word) : haystack.some((token) => token.startsWith(word))

/** Cả cụm đã gõ xuất hiện liền mạch, đúng ranh giới âm tiết (từ cuối được phép gõ dở nếu > 3 ký tự). */
function containsPhrase(haystack: string[], phrase: string): boolean {
  const words = tokens(phrase)
  if (!words.length) return false
  return haystack.some((_, start) =>
    words.every((word, offset) => {
      const token = haystack[start + offset]
      if (token === undefined) return false
      const isLast = offset === words.length - 1
      return isLast && word.length > 3 ? token.startsWith(word) : token === word
    }),
  )
}

/** Truy vấn ≤ 2 từ phải khớp đủ; dài hơn chỉ cần ≥ 60% số từ. */
const required = (count: number) => (count <= 2 ? count : Math.ceil(count * 0.6))

type Query = { phrase: string; words: string[] }

function parseQuery(query: string): Query | null {
  const phrase = expand(normalizeVietnamese(query))
  if (normalizeVietnamese(query).length < 2) return null
  const words = tokens(phrase).filter((word) => word.length > 1 && !QUESTION_WORDS.has(word))
  return words.length ? { phrase: normalizeVietnamese(query), words } : null
}

function rank<T>(items: T[], score: (item: T) => { score: number; hits: number }, query: Query, limit: number): T[] {
  return items
    .map((item, order) => ({ item, order, ...score(item) }))
    .filter((entry) => entry.score >= 10 || entry.hits >= required(query.words.length))
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, limit)
    .map((entry) => entry.item)
}

function scoreCourse(course: Course, query: Query) {
  const titleTokens = tokens(expand(normalizeVietnamese(course.title)))
  let score = containsPhrase(titleTokens, query.phrase) ? 10 : 0
  let hits = 0
  for (const word of query.words) {
    if (tokenHit(titleTokens, word)) {
      score += 2
      hits += 1
    }
  }
  return { score, hits }
}

/** Bài viết: cả cụm trong tiêu đề +10 · mỗi từ khớp tiêu đề +2 · khớp tên chuyên mục +1. */
function scorePost(post: BlogPost, category: string, query: Query) {
  const titleTokens = tokens(normalizeVietnamese(post.title))
  const categoryTokens = tokens(normalizeVietnamese(category))
  let score = containsPhrase(titleTokens, query.phrase) ? 10 : 0
  let hits = 0
  for (const word of query.words) {
    const inTitle = tokenHit(titleTokens, word)
    const inCategory = tokenHit(categoryTokens, word)
    if (inTitle) score += 2
    if (inCategory) score += 1
    if (inTitle || inCategory) hits += 1
  }
  return { score, hits }
}

export function searchSite(query: string, data: SiteSearchData): SiteSearchResults {
  const parsed = parseQuery(query)
  if (!parsed) return { courses: [], posts: [] }
  return {
    courses: rank(data.courses, (course) => scoreCourse(course, parsed), parsed, MAX_COURSE_RESULTS),
    posts: rank(
      data.posts,
      (post) => scorePost(post, data.blogCategories.find((item) => item.id === post.categoryId)?.label ?? "", parsed),
      parsed,
      MAX_POST_RESULTS,
    ),
  }
}

export type SubmitTarget = { type: "course"; slug: string } | { type: "ask"; question: string } | { type: "none" }

/**
 * Submit khi không có dòng gợi ý nào đang được chọn bằng ↑↓ (dòng đang chọn do
 * dropdown tự mở): trùng chính xác tên khoá → tới khoá; còn lại → hỏi Trợ lý AI.
 */
export function resolveSubmit(query: string, data: SiteSearchData): SubmitTarget {
  const question = query.trim()
  if (!question) return { type: "none" }
  const typed = normalizeVietnamese(question)
  const exact = data.courses.find((course) => normalizeVietnamese(course.title) === typed)
  return exact ? { type: "course", slug: exact.slug } : { type: "ask", question }
}
