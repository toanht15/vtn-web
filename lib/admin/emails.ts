import type { EmailMessage } from "@/lib/admin-kit/email/mailer"
import { renderEmail } from "@/lib/admin-kit/email/render"
import { BRAND_PALETTE } from "@/lib/palette"
import { SITE_NAME } from "@/lib/seo"

// Mẫu email của Trang quản trị (#160), tiếng Việt. Khung chung: lib/admin-kit/email/render.ts.

/** Hạn link mời (giây): 7 ngày — người được mời có thể chưa mở thư ngay. */
export const INVITE_EXPIRES_IN = 7 * 24 * 60 * 60
/** Hạn link quên mật khẩu (giây): 1 giờ. */
export const RESET_PASSWORD_EXPIRES_IN = 60 * 60

/** Địa chỉ gửi khi chưa đặt EMAIL_FROM. */
export const DEFAULT_EMAIL_FROM = `${SITE_NAME} <no-reply@viettinhnguyen.vn>`

const ACCENT = BRAND_PALETTE.primary

export function inviteEmail(input: { to: string; name: string; inviterName: string; roleLabel: string; url: string }): EmailMessage {
  return {
    to: input.to,
    subject: `Lời mời vào Trang quản trị ${SITE_NAME}`,
    ...renderEmail({
      accent: ACCENT,
      heading: `Chào ${input.name},`,
      paragraphs: [
        `${input.inviterName} mời bạn vào Trang quản trị website ${SITE_NAME} với vai trò ${input.roleLabel}.`,
        "Bấm nút dưới đây để đặt mật khẩu. Sau đó bạn đăng nhập bằng email này và mật khẩu vừa đặt.",
      ],
      action: { label: "Đặt mật khẩu", url: input.url },
      footer: [
        "Link dùng được một lần, trong 7 ngày. Hết hạn thì nhờ Quản trị viên gửi lại lời mời.",
        "Nếu bạn không biết về lời mời này, cứ bỏ qua thư.",
      ],
    }),
  }
}

export function resetPasswordEmail(input: { to: string; name: string; url: string }): EmailMessage {
  return {
    to: input.to,
    subject: `Đặt lại mật khẩu Trang quản trị ${SITE_NAME}`,
    ...renderEmail({
      accent: ACCENT,
      heading: `Chào ${input.name},`,
      paragraphs: [
        `Có người vừa yêu cầu đặt lại mật khẩu cho tài khoản Trang quản trị ${SITE_NAME} của bạn.`,
        "Bấm nút dưới đây để đặt mật khẩu mới. Đặt xong, mọi phiên đăng nhập cũ sẽ bị đăng xuất.",
      ],
      action: { label: "Đặt mật khẩu mới", url: input.url },
      footer: [
        "Link dùng được một lần, trong 1 giờ.",
        "Nếu bạn không yêu cầu, cứ bỏ qua thư này — mật khẩu hiện tại vẫn giữ nguyên.",
      ],
    }),
  }
}
