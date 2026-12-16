import { betterAuth, type BetterAuthPlugin } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"

// Đăng nhập Trang quản trị bằng Better Auth (plan §4, D3: không tự viết mật mã/phiên). Email + mật khẩu,
// phiên lưu DB, KHÔNG có đăng ký công khai: người dùng đầu tiên tạo bằng lệnh CLI (bootstrap.ts), người
// sau được mời (#160). App chỉ gọi `auth.api.*` từ server (Server Action, layout) — không mở route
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
  /** Bốn bảng Drizzle theo mô hình Better Auth; bảng người dùng phải có cột `role`. */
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
  /** Plugin thêm (vd `nextCookies()` cho Server Action — phải đứng cuối). */
  plugins?: BetterAuthPlugin[]
}

export function createAdminAuth(options: AdminAuthOptions) {
  return betterAuth({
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
    },
    user: {
      additionalFields: {
        // Không cho client tự đặt vai trò (`input: false`): chỉ code server gán.
        role: { type: "string", required: false, defaultValue: options.defaultRole, input: false },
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
}

export type AdminAuth = ReturnType<typeof createAdminAuth>
