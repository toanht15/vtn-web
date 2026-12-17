import type { AdminAuth } from "./create-auth"

// Tạo Quản trị viên đầu tiên từ dòng lệnh (không có trang đăng ký công khai). Idempotent: email đã có →
// không làm gì. Trên production chỉ được tạo khi DB CHƯA có người dùng nào — người thứ hai trở đi phải
// được mời từ Trang quản trị (#160), để lệnh này không thành cửa sau tạo tài khoản quyền cao.

export type FirstAdminInput = {
  email: string
  name: string
  password: string
  role: string
}

export type FirstAdminResult = { status: "created"; userId: string } | { status: "exists"; userId: string }

/** Lỗi nhập liệu hoặc bị từ chối — CLI in thông báo, không in stack. */
export class BootstrapError extends Error {
  override name = "BootstrapError"
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

export async function createFirstAdmin(
  auth: AdminAuth,
  input: FirstAdminInput,
  { production }: { production: boolean },
): Promise<FirstAdminResult> {
  const email = normalizeEmail(input.email)
  const name = input.name.trim()
  if (!EMAIL.test(email)) throw new BootstrapError(`Email không hợp lệ: "${input.email}"`)
  if (!name) throw new BootstrapError("Thiếu tên hiển thị")

  const ctx = await auth.$context
  const existing = await ctx.internalAdapter.findUserByEmail(email)
  if (existing) return { status: "exists", userId: existing.user.id }

  if (production && (await ctx.internalAdapter.countTotalUsers()) > 0) {
    throw new BootstrapError(
      "APP_ENV=production và DB đã có người dùng: không tạo thêm bằng lệnh này. Mời người dùng mới từ Trang quản trị.",
    )
  }

  const { minPasswordLength, maxPasswordLength } = ctx.password.config
  if (input.password.length < minPasswordLength) {
    throw new BootstrapError(`Mật khẩu phải có ít nhất ${minPasswordLength} ký tự`)
  }
  if (input.password.length > maxPasswordLength) {
    throw new BootstrapError(`Mật khẩu dài quá ${maxPasswordLength} ký tự`)
  }

  const user = await ctx.internalAdapter.createUser(
    { email, name, emailVerified: true, role: input.role },
    { method: "admin" },
  )
  await ctx.internalAdapter.linkAccount({
    userId: user.id,
    providerId: "credential",
    accountId: user.id,
    password: await ctx.password.hash(input.password),
  })
  return { status: "created", userId: user.id }
}
