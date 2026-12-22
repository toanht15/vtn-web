// Server Action gọi redirect() thì Next tự chuyển trang ở client, còn promise của action bị reject bằng lỗi
// NEXT_REDIRECT. Nơi gọi cần biết "đã xong và đang chuyển tới đâu" (vd để hiện toast) thì đọc ở đây.

/** Đường dẫn mà action chuyển tới; null nếu `error` không phải redirect. */
export function actionRedirectPath(error: unknown): string | null {
  const digest = (error as { digest?: unknown } | null | undefined)?.digest
  if (typeof digest !== "string") return null
  // Dạng của Next: `NEXT_REDIRECT;<push|replace>;<url>;<status>;` — url có thể chứa dấu chấm phẩy.
  const parts = digest.split(";")
  if (parts[0] !== "NEXT_REDIRECT" || parts.length < 5) return null
  return parts.slice(2, -2).join(";")
}
