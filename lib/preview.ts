// Xem trước (#163): đường dẫn và kiểm tra dùng chung cho route bật/tắt draftMode và thanh "Đang xem bản
// nháp" của site. Hàm thuần, dùng được cả ở site lẫn Trang quản trị.

/** Tham số query mang trang của site cần mở (vd `/khoa-hoc`). */
export const PREVIEW_PATH_PARAM = "duong-dan"

/** Route tắt draftMode rồi quay về trang đang xem — nằm ở site, mở được cả khi phiên đăng nhập đã hết. */
export const PREVIEW_EXIT_PATH = "/xem-truoc/thoat"

export const PREVIEW_MESSAGES = { banner: "Đang xem bản nháp", exit: "Thoát" } as const

/**
 * Chỉ nhận đường dẫn nội bộ của site (chặn open redirect `//evil.example`, `https://…`, `\\`). Sai → `/`.
 * Giữ query và hash.
 */
export function safeSitePath(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/"
  let url: URL
  try {
    url = new URL(value, "http://n")
  } catch {
    return "/"
  }
  return url.origin === "http://n" ? `${url.pathname}${url.search}${url.hash}` : "/"
}

/** Link "Thoát" của thanh xem trước: tắt draftMode rồi về đúng trang đang xem (bản khách thấy). */
export function previewExitHref(path: string): string {
  return `${PREVIEW_EXIT_PATH}?${PREVIEW_PATH_PARAM}=${encodeURIComponent(safeSitePath(path))}`
}
