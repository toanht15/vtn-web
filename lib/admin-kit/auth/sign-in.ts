import { APIError } from "better-auth/api"

import type { AdminAuth } from "./create-auth"

// Đăng nhập bằng email + mật khẩu từ Server Action. Better Auth ghi cookie phiên (qua plugin nextCookies);
// hàm này chỉ quyết định kết quả để màn hình báo lỗi.

export type SignInResult = { ok: true } | { ok: false; reason: "missing" | "invalid" | "rate-limited" }

export type SignInInput = { email: unknown; password: unknown; headers: Headers }

export type SignInDeps = {
  /** Kiểm tra lượt thử của IP (`false` = vượt ngưỡng); không có = không giới hạn. */
  rateLimit?: () => Promise<boolean>
}

export async function signInWithPassword(
  auth: Pick<AdminAuth, "api">,
  { email, password, headers }: SignInInput,
  { rateLimit }: SignInDeps = {},
): Promise<SignInResult> {
  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    return { ok: false, reason: "missing" }
  }
  if (rateLimit && !(await rateLimit())) return { ok: false, reason: "rate-limited" }
  try {
    await auth.api.signInEmail({ body: { email: email.trim(), password }, headers })
    return { ok: true }
  } catch (error) {
    // Mọi lỗi 4xx (sai mật khẩu, email không có, email sai dạng…) đều báo chung một câu: không để lộ email
    // nào có tài khoản. Lỗi khác (DB sập…) ném tiếp cho trang lỗi.
    if (error instanceof APIError && error.statusCode >= 400 && error.statusCode < 500) {
      return { ok: false, reason: "invalid" }
    }
    throw error
  }
}
