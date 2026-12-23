import { describe, expect, it } from "vitest"

import type { DbOrTx } from "../publishing-store"
import { coverUrls, imageCover } from "./cover"
import { courseCohortLabel } from "./journal"

describe("ảnh đại diện của mục", () => {
  it("ưu tiên ảnh Thư viện, chưa có thì ảnh tĩnh, không có gì thì null", () => {
    const image = { mediaId: "m1", alt: "" }
    expect(imageCover({ image, imagePath: "/home/a.webp" })).toBe(image)
    expect(imageCover({ image: null, imagePath: "/home/a.webp" })).toEqual({ path: "/home/a.webp" })
    expect(imageCover({ image: null, imagePath: "" })).toBeNull()
    expect(imageCover({})).toBeNull()
  })

  it("cả danh sách chỉ một câu truy vấn; ảnh không còn trong Thư viện → rỗng", async () => {
    let queries = 0
    const db = { select: () => ({ from: () => ({ where: async () => (queries++, []) }) }) } as unknown as DbOrTx
    const url = await coverUrls(db, [{ mediaId: "m1" }, { mediaId: "m2" }, { path: "/home/a.webp" }, null, undefined])
    expect(queries).toBe(1)
    expect(url({ mediaId: "m1" })).toBe("")
    expect(url({ path: "/home/a.webp" })).toBe("/home/a.webp")
    expect(url(null)).toBe("")
  })
})

describe("courseCohortLabel", () => {
  const label = courseCohortLabel([
    { id: "c1", slug: "van-thu", title: "Văn thư", status: "dang_tuyen", cohorts: [{ id: "d1", code: "K37", startDate: "2026-10-05" }] },
  ])
  it("khoá kèm mã đợt; thiếu đợt thì chỉ khoá; thiếu khoá thì nói rõ", () => {
    expect(label({ courseId: "c1", cohortId: "d1" })).toBe("Văn thư · K37")
    expect(label({ courseId: "c1", cohortId: "" })).toBe("Văn thư")
    expect(label({ courseId: "", cohortId: "" })).toBe("Chưa chọn khoá")
    expect(label({ courseId: "c9", cohortId: "d1" })).toBe("Khoá không còn")
  })
})
