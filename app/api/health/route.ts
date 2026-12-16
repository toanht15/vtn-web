import { sql } from "drizzle-orm"

import { getContentDb } from "@/lib/db/server"

// Endpoint health cho Docker HEALTHCHECK, Caddy, smoke test sau deploy và uptime monitor
// (issue #126, plan §10). Site đọc nội dung từ Postgres (#128), nên DB không trả lời → 503:
// container báo unhealthy thay vì báo ổn trong khi mọi trang trả 500.

export const runtime = "nodejs"
// Luôn chạy lúc request, không được prerender thành file tĩnh lúc build.
export const dynamic = "force-dynamic"

const headers = { "Cache-Control": "no-store" }

export async function GET(): Promise<Response> {
  try {
    await getContentDb().execute(sql`select 1`)
  } catch (error) {
    console.error("[health] DB không trả lời", error)
    return Response.json({ status: "error", db: "down" }, { status: 503, headers })
  }
  return Response.json({ status: "ok" }, { headers })
}
