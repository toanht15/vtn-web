import { getSessionCookie } from "better-auth/cookies"

/**
 * Request có mang cookie phiên không (chưa kiểm tra phiên còn hợp lệ). Dùng ở proxy để đẩy khách chưa đăng
 * nhập về trang đăng nhập sớm; kiểm tra thật (đọc DB) nằm ở layout của khu admin.
 */
export function hasSessionCookie(request: Request): boolean {
  return Boolean(getSessionCookie(request))
}
