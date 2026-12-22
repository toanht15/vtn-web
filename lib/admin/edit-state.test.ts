import { describe, expect, it } from "vitest"

import { isNewItem } from "./edit-state"
import { newItemPath } from "./paths"

const id = "3f0c1b52-6a55-4f0e-9d43-0d5a1b3f7c11"
const nothing = { published: null, draft: null, token: { draftVersion: null, revisionId: null } }
const search = Object.fromEntries(new URL(newItemPath("/admin/truong", id), "http://x").searchParams)

describe("mục mới chưa lưu lần nào (#246)", () => {
  it("form mục mới nằm ở chính đường dẫn trang sửa, chỉ thêm query", () => {
    expect(new URL(newItemPath("/admin/truong", id), "http://x").pathname).toBe(`/admin/truong/${id}`)
    expect(isNewItem(nothing, search)).toBe(true)
  })

  it("id lạ không kèm ?moi=1 không phải mục mới (trang trả 404)", () => {
    expect(isNewItem(nothing, {})).toBe(false)
  })

  it("đã có nháp, bản trên site hay Lịch sử thì không còn là mục mới, dù URL còn ?moi=1", () => {
    const draft = { data: {}, savedAt: new Date(), savedBy: null }
    expect(isNewItem({ ...nothing, draft, token: { draftVersion: 1, revisionId: null } }, search)).toBe(false)
    expect(isNewItem({ ...nothing, published: {} }, search)).toBe(false)
    expect(isNewItem({ ...nothing, token: { draftVersion: null, revisionId: "rev" } }, search)).toBe(false)
  })
})
