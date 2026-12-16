import { describe, expect, it } from "vitest"

import { safeNextPath } from "./redirect"

describe("safeNextPath", () => {
  it.each([
    ["/admin/khoa-hoc?trang=2", "/admin/khoa-hoc?trang=2"],
    ["/admin", "/admin"],
    [undefined, "/admin"],
    ["https://evil.example/admin", "/admin"],
    ["//evil.example/admin", "/admin"],
    ["/\\evil.example", "/admin"],
    ["/khoa-hoc", "/admin"],
    ["/administrator", "/admin"],
    ["/admin/../khoa-hoc", "/admin"],
  ])("%s → %s", (next, expected) => {
    expect(safeNextPath(next, "/admin")).toBe(expected)
  })
})
