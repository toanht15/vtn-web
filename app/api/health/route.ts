// Endpoint health cho Docker HEALTHCHECK, Caddy, smoke test sau deploy và uptime monitor
// (issue #126, plan §10). Chưa có database nên chỉ báo app còn sống; khi có DB (#127)
// thì kiểm tra thêm kết nối DB ở đây và trả 503 nếu DB lỗi.

export const runtime = "nodejs"
// Luôn chạy lúc request, không được prerender thành file tĩnh lúc build.
export const dynamic = "force-dynamic"

export function GET(): Response {
  return Response.json({ status: "ok" }, { headers: { "Cache-Control": "no-store" } })
}
