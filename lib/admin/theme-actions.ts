"use server"

import { eq } from "drizzle-orm"

import { getContentDb } from "@/lib/db/server"
import { users } from "@/lib/db/schema"

import { hasAdminSession, requireAdminUser } from "./auth"
import { isAdminTheme } from "./theme"

/**
 * Lưu màu giao diện của CHÍNH người đang đăng nhập (không nhận id người dùng từ client). Hết phiên → trả lời thay vì
 * chuyển trang: người dùng có thể đang sửa dở một form (#248).
 */
export async function saveAdminThemeAction(theme: unknown): Promise<{ ok: boolean }> {
  if (!(await hasAdminSession())) return { ok: false }
  const user = await requireAdminUser()
  if (!isAdminTheme(theme)) return { ok: false }
  await getContentDb().update(users).set({ adminTheme: theme }).where(eq(users.id, user.id))
  return { ok: true }
}
