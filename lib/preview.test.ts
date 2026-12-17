import { describe, expect, it } from "vitest"

import { previewExitHref, safeSitePath } from "./preview"

describe("safeSitePath", () => {
  it.each([
    ["/khoa-hoc", "/khoa-hoc"],
    ["/khoa-hoc/abc?x=1#y", "/khoa-hoc/abc?x=1#y"],
    ["//evil.example", "/"],
    ["https://evil.example/", "/"],
    ["/\\evil.example", "/"],
    ["khoa-hoc", "/"],
    [undefined, "/"],
  ])("%s → %s", (input, expected) => {
    expect(safeSitePath(input)).toBe(expected)
  })
})

it("previewExitHref", () => {
  expect(previewExitHref("/khoa-hoc")).toBe("/xem-truoc/thoat?duong-dan=%2Fkhoa-hoc")
})
