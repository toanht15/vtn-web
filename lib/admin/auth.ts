import "server-only"

import { nextCookies } from "better-auth/next-js"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { cache } from "react"

import { getContentDb } from "@/lib/db/server"

import { createVtnAuth } from "./auth-config"
import { ADMIN_HOME, signInUrl } from "./paths"
import { can, type Permission } from "./permissions"
import { isRole, type Role } from "./roles"

// Instance Better Auth của app + hàm đọc phiên cho layout / Server Action của Trang quản trị.

type VtnAuth = ReturnType<typeof createVtnAuth>

const holder = globalThis as typeof globalThis & { __vtnAdminAuth?: VtnAuth }

/**
 * Tạo lần đầu cần tới (không lúc import): `next build` nạp module mà không có DB hay BETTER_AUTH_SECRET.
 * Giữ trên globalThis để HMR của `next dev` không tạo lại. `nextCookies()` để Server Action ghi được cookie.
 */
export function getAuth(): VtnAuth {
  holder.__vtnAdminAuth ??= createVtnAuth(getContentDb(), [nextCookies()])
  return holder.__vtnAdminAuth
}

export type AdminUser = { id: string; name: string; email: string; role: Role }

/** Người đang đăng nhập (null nếu chưa có phiên hợp lệ). Gọi nhiều lần trong một request chỉ đọc DB một lần. */
export const getAdminUser = cache(async (): Promise<AdminUser | null> => {
  const session = await getAuth().api.getSession({ headers: await headers() })
  if (!session) return null
  const { id, name, email, role, lockedAt } = session.user
  // Tài khoản bị khoá: phiên đã bị xoá lúc khoá; đây là lớp chặn thứ hai nếu còn sót.
  if (lockedAt) return null
  // Vai trò lạ (enum đổi mà dữ liệu chưa theo) → coi như chưa đăng nhập, không đoán quyền.
  if (!isRole(role)) return null
  return { id, name, email, role }
})

/** Bắt buộc đăng nhập: chưa có phiên → về trang đăng nhập. Dùng ở đầu mọi layout/Server Action của admin. */
export async function requireAdminUser(next?: string): Promise<AdminUser> {
  const user = await getAdminUser()
  if (!user) redirect(signInUrl(next))
  return user
}

/** Trang chủ admin kèm lời báo "không đủ quyền" (Tổng quan đọc `?khong-du-quyen`). */
export const FORBIDDEN_REDIRECT = `${ADMIN_HOME}?khong-du-quyen=1`

/**
 * Bắt buộc có quyền (lib/admin/permissions.ts): chưa đăng nhập → trang đăng nhập; thiếu quyền → về Tổng
 * quan kèm lời báo. Dùng ở layout/trang của khu bị giới hạn VÀ ở đầu mọi Server Action của khu đó.
 */
export async function requirePermission(permission: Permission, next?: string): Promise<AdminUser> {
  const user = await requireAdminUser(next)
  if (!can(user.role, permission)) redirect(FORBIDDEN_REDIRECT)
  return user
}
