import { describe, expect, it } from "vitest"

import { categoryOverlay, universityOverlay } from "./catalog-entities"
import { overlayRows, type PreviewDraft } from "./draft-overlay"

const row = (id: string, slug: string, label: string, position: number) => ({ id, slug, label, shortLabel: null, listed: true, position })
const rows = [row("a", "bao-chi", "Báo chí", 0), row("b", "van-thu", "Văn thư", 1)]
const draft = (entityId: string, data: Record<string, unknown>, entityType = "category"): PreviewDraft => ({ entityType, entityId, data })

describe("overlayRows — chồng nháp lên bản đang chạy (Xem trước, #163)", () => {
  it("không có nháp của loại mục này → giữ nguyên", () => {
    expect(overlayRows(rows, [draft("a", { label: "X" }, "university")], categoryOverlay)).toBe(rows)
  })

  it("mục đã xuất bản: thay giá trị từ nháp, giữ id và thứ tự", () => {
    const result = overlayRows(rows, [draft("a", { slug: "bao-chi", label: "Báo chí mới", shortLabel: "Báo\r\n chí ", listed: false })], categoryOverlay)
    expect(result[0]).toEqual({ id: "a", slug: "bao-chi", label: "Báo chí mới", shortLabel: "Báo\nchí", listed: false, position: 0 })
    expect(result[1]).toBe(rows[1])
  })

  it("nháp bỏ trống trường bắt buộc → dùng giá trị đang chạy", () => {
    const [first] = overlayRows(rows, [draft("a", { slug: "", label: "  " })], categoryOverlay)
    expect(first.label).toBe("Báo chí")
    expect(first.slug).toBe("bao-chi")
  })

  it("mục mới: thêm vào cuối; chưa có tên hay đường dẫn → chưa hiện", () => {
    const result = overlayRows(
      rows,
      [draft("n1", { slug: "moi", label: "Mới", shortLabel: "", listed: true }), draft("n2", { slug: "", label: "Chưa có đường dẫn" })],
      categoryOverlay,
    )
    expect(result.map((r) => [r.id, r.position])).toEqual([["a", 0], ["b", 1], ["n1", 2]])
  })

  it("nháp trùng đường dẫn với mục khác → bỏ qua mục mới", () => {
    const result = overlayRows(rows, [draft("n1", { slug: "van-thu", label: "Trùng" })], categoryOverlay)
    expect(result).toHaveLength(2)
  })

  it("Trường: tên ngắn bỏ trống → dùng tên ngắn đang chạy", () => {
    const universities = [{ id: "u", slug: "dh-vinh", fullName: "ĐH Vinh", shortName: "ĐH\nVinh", position: 0 }]
    const [u] = overlayRows(universities, [draft("u", { slug: "dh-vinh", fullName: "Đại học Vinh", shortName: "" }, "university")], universityOverlay)
    expect(u).toMatchObject({ fullName: "Đại học Vinh", shortName: "ĐH\nVinh" })
  })
})
