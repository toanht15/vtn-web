import { betterAuth, type BetterAuthPlugin } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { APIError } from "better-auth/api"

// Đăng nhập Trang quản trị bằng Better Auth (plan §4, D3: không tự viết mật mã/phiên). Email + mật khẩu,
// phiên lưu DB, KHÔNG có đăng ký công khai: người dùng đầu tiên tạo bằng lệnh CLI (bootstrap.ts), người
// sau được mời (#160) — link mời và link quên mật khẩu dùng chung cơ chế mã dùng một lần của Better Auth
// (password-tokens.ts). Tài khoản bị khoá (cột `lockedAt`) không tạo được phiên mới. App chỉ gọi `auth.api.*` từ server (Server Action, layout) — không mở route
// /api/auth cho tới khi cần (giảm bề mặt tấn công; rate-limit đăng nhập do app tự làm).

export type AuthTables = {
  users: unknown
  sessions: unknown
  accounts: unknown
  verifications: unknown
}

export type AdminAuthOptions = {
  /** Kết nối Drizzle (postgres-js) của app. */
  db: Parameters<typeof drizzleAdapter>[0]
  /** Bốn bảng Drizzle theo mô hình Better Auth; bảng người dùng phải có cột `role`, `lockedAt` (null = đang hoạt động) và `adminTheme`. */
  tables: AuthTables
  /** Vai trò gán cho người dùng mới khi không nói gì. */
  defaultRole: string
  /** Tên app (Better Auth dùng làm tên hiển thị). */
  appName: string
  /** Khoá ký cookie. Mặc định Better Auth đọc BETTER_AUTH_SECRET (thiếu ở production → lỗi). */
  secret?: string
  /**
   * URL gốc của app (BETTER_AUTH_URL). Quyết định cookie có cờ Secure không: `http://…` → không (máy dev,
   * E2E); không đặt → Secure khi NODE_ENV=production.
   */
  baseURL?: string
  /** Header chứa IP thật của khách do reverse proxy ghi đè (không tin header khách tự gửi). */
  clientIpHeader: string
  /** Độ dài mật khẩu tối thiểu. */
  minPasswordLength: number
  /** Hạn link quên mật khẩu, giây. */
  resetPasswordExpiresIn: number
  /**
   * Gửi email đặt lại mật khẩu (Better Auth gọi khi có người xin, email có tài khoản). `token` là mã dùng một
   * lần; nơi dùng tự ghép link tới trang đặt mật khẩu của mình (app không mở route /api/auth).
   */
  sendResetPassword: (data: { user: AuthUser; token: string }) => Promise<void>
  /** Plugin thêm (vd `nextCookies()` cho Server Action — phải đứng cuối). */
  plugins?: BetterAuthPlugin[]
}

/** Người dùng như Better Auth đưa cho callback (đủ trường để quyết định gửi hay không). */
export type AuthUser = { id: string; email: string; name: string; lockedAt?: Date | null }

/** Mã lỗi khi người dùng bị khoá đăng nhập đúng mật khẩu (sign-in.ts đổi thành câu báo riêng). */
export const ACCOUNT_LOCKED = "ACCOUNT_LOCKED"

export function createAdminAuth(options: AdminAuthOptions) {
  const auth = betterAuth({
    appName: options.appName,
    secret: options.secret,
    baseURL: options.baseURL,
    database: drizzleAdapter(options.db, {
      provider: "pg",
      usePlural: true,
      schema: { ...options.tables },
    }),
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: options.minPasswordLength,
      // Đăng nhập sai không nói email có tồn tại hay không (Better Auth luôn trả cùng một lỗi).
      autoSignIn: false,
      resetPasswordTokenExpiresIn: options.resetPasswordExpiresIn,
      // Đặt mật khẩu mới (quên mật khẩu, nhận lời mời) → huỷ mọi phiên đang mở của người đó.
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: ({ user, token }) => options.sendResetPassword({ user: user as AuthUser, token }),
    },
    // Lưu mã dùng một lần dạng băm SHA-256: lộ bảng verifications không lộ link còn hạn.
    verification: { storeIdentifier: "hashed" },
    user: {
      additionalFields: {
        // Không cho client tự đặt vai trò (`input: false`): chỉ code server gán.
        role: { type: "string", required: false, defaultValue: options.defaultRole, input: false },
        lockedAt: { type: "date", required: false, input: false },
        // Màu giao diện người này chọn: app tự ghi bằng Server Action, DB có giá trị mặc định.
        adminTheme: { type: "string", required: false, input: false },
      },
    },
    databaseHooks: {
      session: {
        create: {
          // Chặn ở chỗ tạo phiên (sau khi mật khẩu đúng): tài khoản bị khoá không đăng nhập được, dù đi
          // đường nào. Báo khoá chỉ khi đã đúng mật khẩu nên không lộ email nào có tài khoản.
          before: async (session) => {
            const ctx = await auth.$context
            const user = (await ctx.internalAdapter.findUserById(session.userId)) as AuthUser | null
            if (!user || user.lockedAt) {
              throw APIError.from("FORBIDDEN", { message: "Tài khoản đã bị khoá", code: ACCOUNT_LOCKED })
            }
          },
        },
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7, // 7 ngày
      updateAge: 60 * 60 * 24, // gia hạn tối đa 1 lần/ngày khi còn dùng
    },
    advanced: {
      database: { generateId: "uuid" },
      ipAddress: { ipAddressHeaders: [options.clientIpHeader] },
    },
    telemetry: { enabled: false },
    plugins: options.plugins ?? [],
  })
  return auth
}

export type AdminAuth = ReturnType<typeof createAdminAuth>
