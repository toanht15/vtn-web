import { getMediaStorage } from "@/lib/admin/media-storage"

// Đường dẫn công khai ổn định của ảnh Thư viện ảnh (#162): /media/<id ảnh>/<rộng>w.<webp|avif> (lib/media.ts).
// Đọc từ lớp lưu trữ đang cấu hình (ổ đĩa local hôm nay, S3/R2 sau này) — URL trong DB và HTML không đổi khi
// đổi nơi lưu. Nằm trong nhóm (admin) vì dùng lớp lưu trữ của admin; không cần đăng nhập (proxy.ts chỉ chặn
// /admin*). Khoá chứa id ảnh không bao giờ dùng lại, nên cache vĩnh viễn được.

export async function GET(_request: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const { key } = await params
  const object = await getMediaStorage().get(key.join("/"))
  if (!object) return new Response("Không tìm thấy ảnh", { status: 404, headers: { "Cache-Control": "no-store" } })
  return new Response(object.body, {
    headers: {
      "Content-Type": object.contentType,
      "Content-Length": String(object.size),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  })
}
