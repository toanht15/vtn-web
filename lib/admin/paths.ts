// Đường dẫn của Trang quản trị. proxy.ts, layout và Server Action dùng chung để không lệch nhau.

export const ADMIN_HOME = "/admin"
export const ADMIN_SIGN_IN_PATH = "/admin/dang-nhap"

/** Đường dẫn thuộc khu admin (cần noindex). */
export function isAdminPath(pathname: string): boolean {
  return pathname === ADMIN_HOME || pathname.startsWith(`${ADMIN_HOME}/`)
}

/** Trang đăng nhập (vào được khi chưa có phiên). */
export function isAdminSignInPath(pathname: string): boolean {
  return pathname === ADMIN_SIGN_IN_PATH || pathname.startsWith(`${ADMIN_SIGN_IN_PATH}/`)
}

/** URL trang đăng nhập, kèm đích quay lại nếu có. */
export function signInUrl(next?: string): string {
  if (!next || next === ADMIN_HOME) return ADMIN_SIGN_IN_PATH
  return `${ADMIN_SIGN_IN_PATH}?next=${encodeURIComponent(next)}`
}
