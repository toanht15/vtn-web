// Trạng thái xử lý Lead (CONTEXT.md → Lead, plan O6). Đây là CẤU HÌNH: owner trả lời O6 khác thì sửa
// danh sách này, chạy `pnpm db:generate` (ràng buộc CHECK `leads_status_valid` sinh từ đây — lib/db/schema.ts)
// và thêm vào migration mới một câu UPDATE chuyển Lead đang ở trạng thái bị bỏ sang trạng thái khác.
// Thứ tự ở đây là thứ tự tab trên màn Lead và trong ô đổi trạng thái.
//
// Mặc định theo O6: Mới → Đã liên hệ → Đã đăng ký / Không liên lạc được / Không quan tâm. Chưa phân Lead cho
// từng Tư vấn viên (O6 vế hai chưa trả lời).

export const LEAD_STATUSES = [
  { value: "moi", slug: "moi", label: "Mới" },
  { value: "da_lien_he", slug: "da-lien-he", label: "Đã liên hệ" },
  { value: "da_dang_ky", slug: "da-dang-ky", label: "Đã đăng ký" },
  { value: "khong_lien_lac_duoc", slug: "khong-lien-lac-duoc", label: "Không liên lạc được" },
  { value: "khong_quan_tam", slug: "khong-quan-tam", label: "Không quan tâm" },
] as const

export type LeadStatus = (typeof LEAD_STATUSES)[number]["value"]

export const LEAD_STATUS_VALUES: readonly LeadStatus[] = LEAD_STATUSES.map((s) => s.value)

/**
 * Trạng thái đi được cùng **Hẹn gọi lại** (`leads.call_back_at`): đã gọi mà còn phải gọi tiếp. Lead Mới vốn đã nằm trong
 * danh sách chờ gọi; Đã đăng ký và Không quan tâm là xong việc. CHECK `leads_call_back_status` sinh từ danh sách này.
 */
export const LEAD_CALLBACK_STATUSES = ["da_lien_he", "khong_lien_lac_duoc"] as const satisfies readonly LeadStatus[]

export function canCallBack(status: LeadStatus): boolean {
  return (LEAD_CALLBACK_STATUSES as readonly LeadStatus[]).includes(status)
}

/** Lead mới nhận luôn ở trạng thái này (giá trị mặc định của cột `leads.status`). */
export const DEFAULT_LEAD_STATUS: LeadStatus = "moi"

export function isLeadStatus(value: unknown): value is LeadStatus {
  return typeof value === "string" && (LEAD_STATUS_VALUES as readonly string[]).includes(value)
}

export function leadStatusLabel(value: string): string {
  return LEAD_STATUSES.find((s) => s.value === value)?.label ?? value
}

/** Trạng thái theo slug của tab (`?trang-thai=da-lien-he`); không khớp → `null` (tab Tất cả). */
export function leadStatusBySlug(slug: unknown): LeadStatus | null {
  return LEAD_STATUSES.find((s) => s.slug === slug)?.value ?? null
}

export function leadStatusSlug(value: LeadStatus): string {
  return LEAD_STATUSES.find((s) => s.value === value)!.slug
}
