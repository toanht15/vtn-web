// Lead (Yêu cầu tư vấn) — xem CONTEXT.md → Lead, ADR-0007.
// Hàm thuần dùng chung cho form (client) và /api/lead (server).

export type Lead = {
  name: string
  phone: string
  birthday?: string
  gender?: string
  email?: string
  /** Khoá quan tâm (tên khoá). */
  course?: string
  /** Nguồn: "trang · vị trí nút · bài" — khách không thấy. */
  source: string
}

export type LeadField = "name" | "phone" | "email"

export type LeadValidation = { ok: true; lead: Lead } | { ok: false; errors: Partial<Record<LeadField, string>> }

export const LEAD_MESSAGES: Record<LeadField, string> = {
  name: "Vui lòng nhập họ và tên",
  phone: "Số điện thoại gồm 9–11 chữ số",
  email: "Email chưa đúng định dạng",
}

const OPTIONAL_FIELDS = ["birthday", "gender", "email", "course"] as const

export function validateLead(input: Partial<Record<keyof Lead, unknown>>): LeadValidation {
  const text = (value: unknown) => (typeof value === "string" ? value.trim() : "")
  const lead: Lead = { name: text(input.name), phone: text(input.phone), source: text(input.source) }
  for (const field of OPTIONAL_FIELDS) {
    const value = text(input[field])
    if (value) lead[field] = value
  }

  const errors: Partial<Record<LeadField, string>> = {}
  if (lead.name.length < 2) errors.name = LEAD_MESSAGES.name
  if (!/^\d{9,11}$/.test(lead.phone)) errors.phone = LEAD_MESSAGES.phone
  if (lead.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) errors.email = LEAD_MESSAGES.email

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, lead }
}

const PAGE_NAMES: Record<string, string> = {
  "/": "Trang chủ",
  "/khoa-hoc": "Khoá học",
  "/blog": "Blog",
  "/lien-he": "Liên hệ",
  "/gioi-thieu": "Giới thiệu",
  "/lop-hoc-thuc-te": "Lớp học thực tế",
}

/** Nguồn của Lead: "trang · vị trí nút · bài" (CONTEXT.md → Lead). */
export function leadSource(pathname: string, position: string, item?: string): string {
  let page = PAGE_NAMES[pathname]
  let detail = item
  const nested = /^\/(blog|lop-hoc-thuc-te)\/([^/]+)/.exec(pathname)
  if (!page && nested) {
    page = nested[1] === "blog" ? "Bài viết" : "Lớp học thực tế"
    detail = detail ?? nested[2]
  }
  return [page ?? pathname, position, detail].filter(Boolean).join(" · ")
}
