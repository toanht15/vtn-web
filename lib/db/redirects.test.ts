import { describe, expect, it } from "vitest"

import { nextRedirects, redirectTarget, type RedirectMap } from "./redirects"

/** Áp lần lượt nhiều lần Xuất bản. */
function publishAll(steps: Array<[from: string | null, to: string]>, start: RedirectMap = {}) {
  return steps.reduce<RedirectMap>((map, [from, to]) => nextRedirects(map, from, to), start)
}

/** Bảng rút gọn: không đích nào là nguồn của dòng khác, không dòng nào trỏ về chính nó. */
function expectCollapsed(map: RedirectMap) {
  for (const [from, to] of Object.entries(map)) {
    expect(to).not.toBe(from)
    expect(Object.hasOwn(map, to), `${from} → ${to} → ${map[to]}`).toBe(false)
  }
}

describe("nextRedirects", () => {
  it("mục mới hoặc Xuất bản không đổi slug: không thêm gì", () => {
    expect(nextRedirects({}, null, "/khoa-hoc/a")).toEqual({})
    expect(nextRedirects({ "/khoa-hoc/x": "/khoa-hoc/a" }, "/khoa-hoc/a", "/khoa-hoc/a")).toEqual({ "/khoa-hoc/x": "/khoa-hoc/a" })
  })

  it("đổi slug: đường dẫn cũ chuyển sang đường dẫn mới", () => {
    expect(nextRedirects({}, "/khoa-hoc/a", "/khoa-hoc/b")).toEqual({ "/khoa-hoc/a": "/khoa-hoc/b" })
  })

  it("đổi hai lần: đường dẫn đầu tiên đi thẳng tới đường dẫn cuối (không A→B→C)", () => {
    const map = publishAll([
      ["/blog/a", "/blog/b"],
      ["/blog/b", "/blog/c"],
    ])
    expect(map).toEqual({ "/blog/a": "/blog/c", "/blog/b": "/blog/c" })
    expectCollapsed(map)
  })

  it("đổi về slug cũ: gỡ chuyển hướng đi từ nó, không tạo vòng", () => {
    const map = publishAll([
      ["/khoa-hoc/a", "/khoa-hoc/b"],
      ["/khoa-hoc/b", "/khoa-hoc/a"],
    ])
    expect(map).toEqual({ "/khoa-hoc/b": "/khoa-hoc/a" })
    expectCollapsed(map)
  })

  it("mục khác lấy lại slug cũ: gỡ chuyển hướng cũ, trang mới thắng", () => {
    const map = publishAll([
      ["/khoa-hoc/a", "/khoa-hoc/b"],
      [null, "/khoa-hoc/a"],
    ])
    expect(map).toEqual({})
  })

  it("không đụng tới chuyển hướng của mục khác", () => {
    const map = publishAll([["/blog/a", "/blog/b"]], { "/khoa-hoc/a": "/khoa-hoc/b" })
    expect(map).toEqual({ "/khoa-hoc/a": "/khoa-hoc/b", "/blog/a": "/blog/b" })
  })

  it("chuỗi đổi slug bất kỳ luôn giữ bảng rút gọn và mọi đường dẫn từng dùng tới đường dẫn cuối", () => {
    const slugs = ["a", "b", "c", "d"].map((s) => `/khoa-hoc/${s}`)
    // Mọi dãy 5 lần đổi slug của một khoá, bắt đầu ở a.
    const sequences: string[][] = [[slugs[0]]]
    for (let step = 0; step < 5; step++) {
      for (const seq of sequences.splice(0)) for (const next of slugs) sequences.push([...seq, next])
    }
    for (const seq of sequences) {
      let map: RedirectMap = {}
      for (let i = 1; i < seq.length; i++) map = nextRedirects(map, seq[i - 1], seq[i])
      expectCollapsed(map)
      const last = seq.at(-1)!
      expect(redirectTarget(map, last)).toBeNull()
      for (const used of new Set(seq)) if (used !== last) expect(redirectTarget(map, used)).toBe(last)
    }
  })
})

describe("redirectTarget", () => {
  it("không nhầm khoá có sẵn của object", () => {
    expect(redirectTarget({}, "constructor")).toBeNull()
    expect(redirectTarget({ "/blog/a": "/blog/b" }, "/blog/a")).toBe("/blog/b")
  })
})
