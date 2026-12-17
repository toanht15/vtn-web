// Chuyển hướng khi đổi slug (#165, ADR-0011 → Consequences). Bảng `redirects` (lib/db/schema.ts) luôn ở
// dạng rút gọn: mọi `to_path` là đường dẫn đang có trang, không là `from_path` của dòng nào — nên không có
// chuỗi A→B→C và không có vòng. Ba quy tắc, áp mỗi lần Xuất bản một mục có đường dẫn công khai:
//
// 1. Đường dẫn mới của mục lại có trang → gỡ dòng chuyển hướng ĐI TỪ nó (tạo lại slug trùng `from_path`).
// 2. Đổi slug cũ → mới: các dòng đang trỏ tới đường dẫn cũ trỏ thẳng tới đường dẫn mới (rút gọn chuỗi).
// 3. Thêm (hoặc thay) dòng cũ → mới.
//
// `nextRedirects` là bản thuần của đúng ba quy tắc đó (test đơn vị: redirects.test.ts); `syncRedirect` làm
// cùng việc bằng SQL trong transaction Xuất bản (test DB: lib/admin/redirects.db.test.ts). Site và admin
// đều import được file này.
import { eq } from "drizzle-orm"

import type { Db } from "./client"
import { redirects } from "./schema"

/** Bảng chuyển hướng: đường dẫn cũ → đường dẫn hiện tại. */
export type RedirectMap = Readonly<Record<string, string>>

/**
 * Bảng sau khi Xuất bản một mục: `from` = đường dẫn đang trên site trước lần Xuất bản này (null = mục mới),
 * `to` = đường dẫn sau khi Xuất bản.
 */
export function nextRedirects(current: RedirectMap, from: string | null, to: string): Record<string, string> {
  const next: Record<string, string> = {}
  for (const [source, target] of Object.entries(current)) {
    if (source === to) continue // quy tắc 1
    next[source] = from !== null && from !== to && target === from ? to : target // quy tắc 2
  }
  if (from !== null && from !== to) next[from] = to // quy tắc 3
  return next
}

/** Đích chuyển hướng của một đường dẫn; null = không có. Một bước là đủ, vì bảng đã rút gọn. */
export function redirectTarget(map: RedirectMap, path: string): string | null {
  return Object.hasOwn(map, path) ? map[path] : null
}

/** Kiểu `db` chấp nhận cả kết nối lẫn transaction. */
type DbLike = Pick<Db, "insert" | "update" | "delete">

/** `nextRedirects` bằng SQL — gọi trong transaction Xuất bản, sau khi ghi bảng typed của mục. */
export async function syncRedirect(db: DbLike, from: string | null, to: string): Promise<void> {
  await db.delete(redirects).where(eq(redirects.fromPath, to))
  if (from === null || from === to) return
  await db.update(redirects).set({ toPath: to }).where(eq(redirects.toPath, from))
  await db
    .insert(redirects)
    .values({ fromPath: from, toPath: to })
    .onConflictDoUpdate({ target: redirects.fromPath, set: { toPath: to, updatedAt: new Date() } })
}

/** Mục bị xoá hẳn: gỡ các chuyển hướng trỏ tới đường dẫn của nó (đích sẽ là 404). */
export async function dropRedirectsTo(db: DbLike, path: string): Promise<void> {
  await db.delete(redirects).where(eq(redirects.toPath, path))
}

/** Cả bảng, cho site (cache theo tag `redirects` ở lib/content.ts). */
export async function readRedirects(db: Db): Promise<Record<string, string>> {
  const rows = await db.select({ fromPath: redirects.fromPath, toPath: redirects.toPath }).from(redirects)
  return Object.fromEntries(rows.map((row) => [row.fromPath, row.toPath]))
}
