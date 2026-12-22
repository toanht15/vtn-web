import { describe, expect, it } from "vitest"

import { previousPageIsOnSite } from "./site-history"

const direct = {
  canGoBack: undefined,
  historyLength: 2,
  origin: "https://vtn.test",
  pathname: "/gioi-thieu",
  referrer: "",
  loadedUrl: "https://vtn.test/gioi-thieu",
}

describe("previousPageIsOnSite (#212)", () => {
  it("có Navigation API → theo đúng canGoBack", () => {
    expect(previousPageIsOnSite({ ...direct, canGoBack: true })).toBe(true)
    expect(previousPageIsOnSite({ ...direct, canGoBack: false, referrer: "https://vtn.test/blog" })).toBe(false)
  })

  it("mở thẳng ở tab mới (history.length = 2, không referrer) → không lùi", () => {
    expect(previousPageIsOnSite(direct)).toBe(false)
  })

  it("tới từ site khác → không lùi", () => {
    expect(previousPageIsOnSite({ ...direct, referrer: "https://www.google.com/" })).toBe(false)
  })

  it("tới từ trang cùng site, có tải lại trang → lùi", () => {
    expect(previousPageIsOnSite({ ...direct, referrer: "https://vtn.test/blog" })).toBe(true)
  })

  it("điều hướng trong site không tải lại (referrer vẫn rỗng) → lùi", () => {
    expect(previousPageIsOnSite({ ...direct, loadedUrl: "https://vtn.test/blog" })).toBe(true)
  })

  it("link nội bộ mở ở tab mới (chỉ có một mục lịch sử) → không lùi", () => {
    expect(previousPageIsOnSite({ ...direct, historyLength: 1, referrer: "https://vtn.test/" })).toBe(false)
  })
})
