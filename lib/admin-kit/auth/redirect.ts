// Đích quay lại sau khi đăng nhập (`?next=`). Chỉ nhận đường dẫn nội bộ trong khu admin — chặn open
// redirect kiểu `?next=https://evil.example` hay `//evil.example`.

export function safeNextPath(next: unknown, home: string): string {
  if (typeof next !== "string") return home
  if (!next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return home
  let url: URL
  try {
    url = new URL(next, "http://n")
  } catch {
    return home
  }
  if (url.origin !== "http://n") return home
  const inside = url.pathname === home || url.pathname.startsWith(`${home}/`)
  return inside ? `${url.pathname}${url.search}` : home
}
