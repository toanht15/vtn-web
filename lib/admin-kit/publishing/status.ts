// Trạng thái nội dung của một mục (docs/admin-ui.md §2) suy từ bản đang chạy + nháp. Các trạng thái riêng
// của từng loại mục (Ngừng tuyển, Gỡ xuống) do nơi dùng thêm vào.

export type ContentStatus = "published" | "draft" | "changed"

/** `published`: đang có trên site. `hasDraft`: có nháp (luôn khác bản trên site — nháp trùng bị xoá khi lưu). */
export function contentStatus({ published, hasDraft }: { published: boolean; hasDraft: boolean }): ContentStatus {
  if (!published) return "draft"
  return hasDraft ? "changed" : "published"
}
