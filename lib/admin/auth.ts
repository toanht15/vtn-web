import "server-only"

import { nextCookies } from "better-auth/next-js"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { cache } from "react"

import { getContentDb } from "@/lib/db/server"

import { createVtnAuth } from "./auth-config"
import { ADMIN_HOME, ADMIN_REQUEST_PATH_HEADER, signInUrl } from "./paths"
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

/**
 * Bắt buộc đăng nhập: chưa có phiên (hoặc phiên đã hết hạn) → về trang đăng nhập, kèm `?next=` là trang đang mở
 * (proxy.ts ghi vào header, #231). Dùng ở đầu mọi layout/Server Action của admin. Trang đăng nhập vẫn lọc `next`
 * bằng safeNextPath().
 */
export async function requireAdminUser(): Promise<AdminUser> {
  const user = await getAdminUser()
  if (!user) redirect(signInUrl((await headers()).get(ADMIN_REQUEST_PATH_HEADER) ?? undefined))
  return user
}

/** Trang chủ admin kèm lời báo "không đủ quyền" (Tổng quan đọc `?khong-du-quyen`). */
export const FORBIDDEN_REDIRECT = `${ADMIN_HOME}?khong-du-quyen=1`

/**
 * Bắt buộc có quyền (lib/admin/permissions.ts): chưa đăng nhập → trang đăng nhập; thiếu quyền → về Tổng
 * quan kèm lời báo. Dùng ở layout/trang của khu bị giới hạn VÀ ở đầu mọi Server Action của khu đó.
 */
export async function requirePermission(permission: Permission): Promise<AdminUser> {
  const user = await requireAdminUser()
  if (!can(user.role, permission)) redirect(FORBIDDEN_REDIRECT)
  return user
}
