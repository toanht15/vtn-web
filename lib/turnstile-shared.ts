// Hằng số Turnstile dùng chung cho client (widget) và server (#131). Không import gì của Node ở đây.

/** Tên trường chứa token Turnstile trong body JSON của /api/lead và /api/chat. */
export const TURNSTILE_FIELD = "turnstileToken"

/** Script widget, render thủ công (`turnstile.render`) — chỉ tải khi đã cấu hình sitekey. */
export const TURNSTILE_SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"

/** `action` gắn vào token — xem theo từng nơi trong bảng Turnstile của Cloudflare. */
export type TurnstileAction = "lead" | "chat"
