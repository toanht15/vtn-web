// Xem trước (#163, plan §7.2): khi draftMode bật, lib/content.ts đọc bản đang chạy rồi chồng các nháp đã
// lưu (bảng `drafts`) lên, ngay trên các dòng bảng typed — trước khi đổi sang hình dạng của site. Nhờ vậy
// trang thật render bằng đúng code thường, chỉ khác dữ liệu.
//
// Mỗi loại mục xem trước được khai một `RowOverlay` (vd lib/db/catalog-entities.ts); hàm đọc của phần nội
// dung đó (lib/db/read-content.ts) gọi `overlayRows`. Đọc bảng drafts: lib/db/read-drafts.ts. File này chỉ
// có hàm thuần: form client của Trang quản trị import lib/db/catalog-entities, mà file đó import file này.

/** Một nháp đã lưu. `data`: object phẳng các trường của form (lib/admin/entities). */
export type PreviewDraft = { entityType: string; entityId: string; data: Record<string, unknown> }

/** Dòng bảng typed tối thiểu để chồng nháp: id, thứ tự, đường dẫn (unique). */
type OverlayRow = { id: string; position: number; slug: string }

/**
 * Cách chồng nháp của một loại mục lên dòng bảng typed. `toRow(data, current)` trả giá trị các cột lấy từ
 * nháp; `current` là dòng đang chạy (`undefined` = mục chưa từng Xuất bản). Nháp chưa đủ để hiện (vd mục mới
 * chưa có tên hay đường dẫn) → `null`, giữ nguyên bản đang chạy.
 */
export type RowOverlay<Row extends OverlayRow> = {
  entityType: string
  toRow(data: Record<string, unknown>, current: Row | undefined): Omit<Row, "id" | "position"> | null
}

/**
 * Chồng nháp của `overlay.entityType` lên `rows`: mục đã xuất bản được thay giá trị, mục mới (chỉ có nháp)
 * thêm vào cuối. Nháp làm trùng đường dẫn với mục khác thì bỏ qua (Xuất bản cũng sẽ bị từ chối).
 */
export function overlayRows<Row extends OverlayRow>(rows: Row[], drafts: readonly PreviewDraft[], overlay: RowOverlay<Row>): Row[] {
  const mine = drafts.filter((draft) => draft.entityType === overlay.entityType)
  if (!mine.length) return rows

  const byId = new Map(mine.map((draft) => [draft.entityId, draft.data]))
  const result: Row[] = []
  for (const row of rows) {
    const data = byId.get(row.id)
    const values = data ? overlay.toRow(data, row) : null
    result.push(values ? ({ ...row, ...values } as Row) : row)
  }
  const known = new Set(rows.map((row) => row.id))
  let position = rows.reduce((max, row) => Math.max(max, row.position), -1)
  for (const draft of mine) {
    if (known.has(draft.entityId)) continue
    const values = overlay.toRow(draft.data, undefined)
    if (values) result.push({ ...values, id: draft.entityId, position: ++position } as Row)
  }

  // Đường dẫn trùng: giữ dòng đến trước (bản đang chạy đứng trước mục mới).
  const seen = new Set<string>()
  return result.filter((row) => {
    if (seen.has(row.slug)) return false
    seen.add(row.slug)
    return true
  })
}

/** Chuỗi trong nháp, cắt khoảng trắng hai đầu; không phải chuỗi hoặc rỗng → `fallback`. */
export function draftText(value: unknown, fallback: string | undefined): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : fallback
}

/** Tên chia dòng sẵn trong nháp: chuẩn hoá xuống dòng, cắt từng dòng (như khi Xuất bản). */
export function draftLines(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback
  return value
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n")
}

export function draftBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback
}
