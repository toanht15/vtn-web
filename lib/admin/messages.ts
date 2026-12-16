import type { SignInResult } from "@/lib/admin-kit/auth/sign-in"

// Câu báo lỗi của màn Đăng nhập Trang quản trị. Tách khỏi session-actions.ts (file "use server" chỉ được
// export hàm async) để E2E dùng lại đúng câu chữ.
export const SIGN_IN_ERRORS: Record<Exclude<SignInResult, { ok: true }>["reason"], string> = {
  missing: "Nhập email và mật khẩu.",
  invalid: "Email hoặc mật khẩu không đúng.",
  "rate-limited": "Bạn thử đăng nhập quá nhiều lần. Vui lòng đợi ít phút rồi thử lại.",
}
