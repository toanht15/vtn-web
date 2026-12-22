/**
 * Server Action hỏng mà không có kết quả: có phải vì phiên đăng nhập đã mất không? Không còn cookie phiên thì proxy chuyển
 * hướng cả request của action, client chỉ thấy một lỗi chung, giống hệt lỗi mạng. Hỏi lại chính trang đang mở và không đi theo
 * chuyển hướng: trang cần đăng nhập mà trả về chuyển hướng tức là đã mất phiên. Mạng hỏng → false.
 */
export async function isSignedOut(pageUrl: string, request: typeof fetch = fetch): Promise<boolean> {
  try {
    const response = await request(pageUrl, { method: "HEAD", redirect: "manual", cache: "no-store" })
    return response.type === "opaqueredirect"
  } catch {
    return false
  }
}
