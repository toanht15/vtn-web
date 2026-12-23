// Lead (Yêu cầu tư vấn) — xem CONTEXT.md → Lead, ADR-0007.
// Hàm thuần dùng chung cho form (client) và /api/lead (server).

export type Lead = {
  name: string
  phone: string
  /** Ngày sinh dạng YYYY-MM-DD (giá trị của `<input type="date">`). */
  birthday?: string
  gender?: string
  email?: string
  /** Khoá quan tâm (tên khoá). */
  course?: string
  /** Nguồn: "trang · vị trí nút · bài" — khách không thấy. */
  source: string
}

/** Các trường khách gõ tay — có dòng nhắc lỗi riêng dưới ô nhập. */
export type LeadField = "name" | "phone" | "email" | "course"

export type LeadValidation = { ok: true; lead: Lead } | { ok: false; errors: Partial<Record<LeadField, string>> }

/**
 * Độ dài tối đa (đếm như `maxLength` của ô nhập). Form đặt `maxLength` theo bảng này nên khách thật
 * không chạm tới; server vẫn kiểm tra vì request có thể không đi qua form (báo cáo review P0-2).
 */
export const LEAD_MAX_LENGTH = { name: 100, email: 254, course: 200, source: 200 } as const

export const LEAD_MESSAGES = {
  name: "Vui lòng nhập họ và tên",
  nameTooLong: `Họ và tên tối đa ${LEAD_MAX_LENGTH.name} ký tự`,
  phone: "Số điện thoại gồm 9–11 chữ số",
  email: "Email chưa đúng định dạng",
  /** /api/lead trả 429: IP đã gửi quá ngưỡng (#130). */
  rateLimited: "Bạn gửi quá nhiều lần, vui lòng thử lại sau.",
  /** Mọi lỗi gửi khác (mạng, 5xx). */
  sendFailed: "Gửi chưa được, vui lòng thử lại.",
  /** Gửi lỗi khi khách đã đóng popup / rời form (#245) — hiện ở thông báo chung của site. */
  unsent: "Yêu cầu tư vấn của bạn chưa gửi được.",
  /** Ô kiểm Turnstile hiện ngoài form, sau khi khách đã rời form lúc đang gửi (#245). */
  confirmHuman: "Bấm ô bên dưới để gửi nốt yêu cầu tư vấn của bạn.",
} as const

/**
 * /api/lead không trả lời trong chừng này thì form báo `sendFailed` và cho gửi lại (#247). Phải dài hơn thời gian
 * server có thể cần (kiểm Turnstile tối đa 5 giây + ghi DB), vì lúc hết giờ server có thể đã ghi Lead rồi.
 */
export const LEAD_SEND_TIMEOUT_MS = 20_000

/**
 * Cắt chuỗi do site tự điền cho vừa `max`, để dài quá không làm mất Lead. Cắt trúng giữa một emoji thì bỏ nửa
 * surrogate còn sót; bỏ khoảng trắng cuối vì bộ lọc Lead so đúng nguyên văn sau khi trim (lib/admin/lead-filters.ts).
 */
const clip = (value: string, max: number) => value.slice(0, max).replace(/[\uD800-\uDBFF]$/, "").trimEnd()

const GENDERS = ["Nam", "Nữ"]

export function validateLead(input: Partial<Record<keyof Lead, unknown>>): LeadValidation {
  const text = (value: unknown) => (typeof value === "string" ? value.trim() : "")
  const lead: Lead = {
    name: text(input.name),
    phone: text(input.phone),
    // Nguồn do site tự ghi, khách không thấy và không sửa được.
    source: clip(text(input.source), LEAD_MAX_LENGTH.source),
  }
  const email = text(input.email)
  // Khoá quan tâm do form điền sẵn: tên khoá (tới 200 ký tự) + " (Khóa …)" có thể vượt giới hạn, và form "Gọi lại
  // cho tôi" không cho khách sửa. Khách tự gõ thì `maxLength` của ô đã chặn trước.
  const course = clip(text(input.course), LEAD_MAX_LENGTH.course)
  // Ngày sinh và giới tính không phải ô gõ tự do (ô date, nút Nam/Nữ): sai dạng thì bỏ trống.
  const birthday = text(input.birthday)
  const gender = text(input.gender)
  if (/^\d{4}-\d{2}-\d{2}$/.test(birthday)) lead.birthday = birthday
  if (GENDERS.includes(gender)) lead.gender = gender
  if (email) lead.email = email
  if (course) lead.course = course

  const errors: Partial<Record<LeadField, string>> = {}
  if (lead.name.length < 2) errors.name = LEAD_MESSAGES.name
  else if (lead.name.length > LEAD_MAX_LENGTH.name) errors.name = LEAD_MESSAGES.nameTooLong
  if (!/^\d{9,11}$/.test(lead.phone)) errors.phone = LEAD_MESSAGES.phone
  if (email && (email.length > LEAD_MAX_LENGTH.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    errors.email = LEAD_MESSAGES.email
  }

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, lead }
}

/**
 * Tên ô bẫy bot (honeypot) trong mọi form Lead (báo cáo review P0-3). Khách thật không thấy và không
 * Tab tới được ô này (`LeadHoneypot`), nên ô có giá trị nghĩa là bot đã tự điền.
 */
export const LEAD_HONEYPOT = "website"

/** Ô bẫy bot có giá trị (bất kỳ giá trị nào khác rỗng) → request do bot gửi. */
export function isHoneypotFilled(input: Record<string, unknown>): boolean {
  const value = input[LEAD_HONEYPOT]
  return value !== undefined && value !== null && value !== ""
}

const PAGE_NAMES: Record<string, string> = {
  "/": "Trang chủ",
  "/khoa-hoc": "Khoá học",
  "/blog": "Blog",
  "/lien-he": "Liên hệ",
  "/gioi-thieu": "Giới thiệu",
  "/lop-hoc-thuc-te": "Lớp học thực tế",
}

/** Trang con có slug: bài viết, nhật ký lớp học, trang riêng của khoá (ADR-0011). */
const NESTED_PAGE_NAMES: Record<string, string> = {
  blog: "Bài viết",
  "lop-hoc-thuc-te": "Lớp học thực tế",
  "khoa-hoc": "Khoá học",
}

/** Nguồn của Lead: "trang · vị trí nút · bài" (CONTEXT.md → Lead). */
export function leadSource(pathname: string, position: string, item?: string): string {
  let page = PAGE_NAMES[pathname]
  let detail = item
  const nested = /^\/(blog|lop-hoc-thuc-te|khoa-hoc)\/([^/]+)/.exec(pathname)
  if (!page && nested) {
    page = NESTED_PAGE_NAMES[nested[1]]
    detail = detail ?? nested[2]
  }
  return [page ?? pathname, position, detail].filter(Boolean).join(" · ")
}
