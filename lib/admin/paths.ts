import { PREVIEW_PATH_PARAM } from "@/lib/preview"

// Đường dẫn của Trang quản trị. proxy.ts, layout và Server Action dùng chung để không lệch nhau.

export const ADMIN_HOME = "/admin"
export const ADMIN_SIGN_IN_PATH = "/admin/dang-nhap"
/** Quên mật khẩu: nhập email để nhận link đặt lại (#160). */
export const ADMIN_FORGOT_PASSWORD_PATH = "/admin/quen-mat-khau"
/** Đặt mật khẩu bằng link trong email (lời mời hoặc quên mật khẩu, #160): `?token=…` (+ `&loai=moi`). */
export const ADMIN_SET_PASSWORD_PATH = "/admin/dat-mat-khau"

const PUBLIC_ADMIN_PATHS = [ADMIN_SIGN_IN_PATH, ADMIN_FORGOT_PASSWORD_PATH, ADMIN_SET_PASSWORD_PATH]

/** Đường dẫn thuộc khu admin (cần noindex). */
export function isAdminPath(pathname: string): boolean {
  return pathname === ADMIN_HOME || pathname.startsWith(`${ADMIN_HOME}/`)
}

/** Trang vào được khi chưa có phiên: đăng nhập, quên mật khẩu, đặt mật khẩu. */
export function isAdminPublicPath(pathname: string): boolean {
  return PUBLIC_ADMIN_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`))
}

/** URL trang đăng nhập, kèm đích quay lại nếu có. */
export function signInUrl(next?: string): string {
  if (!next || next === ADMIN_HOME) return ADMIN_SIGN_IN_PATH
  return `${ADMIN_SIGN_IN_PATH}?next=${encodeURIComponent(next)}`
}

/**
 * Header nội bộ: đường dẫn + query của request vào /admin*, do proxy.ts luôn ghi đè (client không tự đặt được).
 * Layout và Server Action không biết URL đang mở; requireAdminUser() đọc header này để dựng `?next=` (#231).
 */
export const ADMIN_REQUEST_PATH_HEADER = "x-vtn-admin-path"

/** Các khu nhập liệu (plan §7.1). Trang sửa: `<khu>/<id uuid>`; mục mới: `<khu>/moi` → `newItemPath`. */
export const ADMIN_SECTIONS = {
  courses: "/admin/khoa-hoc",
  categories: "/admin/danh-muc",
  universities: "/admin/truong",
  blogPosts: "/admin/bai-viet",
  journal: "/admin/lop-hoc-thuc-te",
  reviews: "/admin/lop-hoc-thuc-te/cam-nhan",
  banners: "/admin/banner",
  media: "/admin/thu-vien-anh",
  leads: "/admin/lead",
  settings: "/admin/cai-dat",
  users: "/admin/nguoi-dung",
  /** Nhật ký hoạt động (#172): chỉ đọc `audit_log`, không có trang sửa. */
  activity: "/admin/nhat-ky-hoat-dong",
} as const

/** Xuất CSV của màn Lead theo bộ lọc đang chọn (#171) — Route Handler, cùng query string với danh sách. */
export const LEAD_EXPORT_PATH = `${ADMIN_SECTIONS.leads}/xuat-csv`

/** Số Lead cần gọi và mốc thay đổi, trình duyệt hỏi mỗi phút (components/admin/lead-pulse.tsx) — Route Handler, JSON. */
export const LEAD_PULSE_PATH = `${ADMIN_SECTIONS.leads}/nhip`

export const editPath = (section: string, id: string) => `${section}/${id}`
export const newPath = (section: string) => `${section}/moi`

/**
 * Form của mục mới chưa lưu lần nào: `<khu>/<id>?moi=1`. `<khu>/moi` cấp id rồi chuyển ngay tới đây, để lần Lưu nháp /
 * Xuất bản đầu chỉ bỏ query: vẫn là một trang nên Next không dựng lại form, người dùng gõ tiếp ngay không mất chữ
 * (#246). Đừng dựng form ở route riêng (`moi/page.tsx`): chuyển route là dựng lại form từ DB.
 */
export const newItemPath = (section: string, id: string) => `${editPath(section, id)}?${NEW_ITEM_PARAM}=1`
const NEW_ITEM_PARAM = "moi"
export type NewItemSearch = { [NEW_ITEM_PARAM]?: string | string[] }
export const isNewItemUrl = (search: NewItemSearch) => search[NEW_ITEM_PARAM] === "1"

/** Link đặt mật khẩu trong email. `baseUrl`: URL gốc trình duyệt mở app (BETTER_AUTH_URL). */
export function setPasswordUrl(baseUrl: string, token: string, kind: "invite" | "reset"): string {
  const url = new URL(ADMIN_SET_PASSWORD_PATH, baseUrl)
  url.searchParams.set("token", token)
  if (kind === "invite") url.searchParams.set("loai", "moi")
  return url.toString()
}

/** Route bật Xem trước (draftMode) rồi mở trang `path` của site — app/(admin)/admin/xem-truoc (#163). */
export const ADMIN_PREVIEW_PATH = "/admin/xem-truoc"
export const adminPreviewHref = (path: string) => `${ADMIN_PREVIEW_PATH}?${PREVIEW_PATH_PARAM}=${encodeURIComponent(path)}`
