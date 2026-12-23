import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import { contrastRatio } from "@/lib/palette"

import { ADMIN_THEMES, DEFAULT_ADMIN_THEME, isAdminTheme, toAdminTheme } from "./theme"

// Đọc thẳng app/admin-theme.css: màu trong CSS là màu người dùng thấy, không có bản chép thứ hai để lệch.
const css = readFileSync("app/admin-theme.css", "utf8")

function themeColors(selector: string): Record<string, string> {
  const start = css.indexOf(`:root:has([${selector}]) {`)
  if (start < 0) return {}
  const block = css.slice(start, css.indexOf("}", start))
  return Object.fromEntries([...block.matchAll(/--ad-([a-z0-9]+):\s*(#[0-9a-f]{6});/g)].map(([, name, hex]) => [name, hex]))
}

const colorsOf = (id: string) => themeColors(id === DEFAULT_ADMIN_THEME ? "data-admin" : `data-admin-theme="${id}"`)

/** [chữ, nền] phải đạt 4,5:1 (chữ thường). */
const TEXT_PAIRS = [
  ["t", "s"], ["t", "g"], ["t", "s2"], ["t", "soft"], ["t", "softh"], ["t", "ln"],
  ["m", "s"], ["m", "g"], ["m", "s2"], ["m", "soft"],
  ["a", "s"], ["a", "g"], ["a", "s2"], ["a", "soft"], ["a", "softh"],
  ["pt", "p"], ["pt", "ph"], ["pt", "red"],
  ["red", "s"], ["red", "g"], ["red", "s2"],
  ["toastt", "toast"],
] as const

/** Hình và viền mang nghĩa (viền focus, ô đang chọn, chấm trạng thái) phải đạt 3:1. */
const SHAPE_PAIRS = [["p", "s"], ["p", "g"], ["m", "s"], ["red", "s"]] as const

describe("theme Trang quản trị", () => {
  const names = Object.keys(colorsOf(DEFAULT_ADMIN_THEME)).sort()

  it.each(ADMIN_THEMES)("$id: đủ màu, đạt AA, ô mẫu đúng màu thật", ({ id, ground, primary }) => {
    const colors = colorsOf(id)
    expect(Object.keys(colors).sort()).toEqual(names)
    for (const [text, background] of TEXT_PAIRS)
      expect(contrastRatio(colors[text], colors[background]), `${id}: ${text} trên ${background}`).toBeGreaterThanOrEqual(4.5)
    for (const [shape, background] of SHAPE_PAIRS)
      expect(contrastRatio(colors[shape], colors[background]), `${id}: ${shape} cạnh ${background}`).toBeGreaterThanOrEqual(3)
    expect([ground, primary]).toEqual([colors.g, colors.p])
  })

  it("giá trị lạ → màu mặc định", () => {
    expect(isAdminTheme("dem")).toBe(true)
    expect(isAdminTheme("hong")).toBe(false)
    expect(toAdminTheme(undefined)).toBe("tim")
  })
})

describe("màu viết cứng trong Trang quản trị", () => {
  // Màu viết cứng không đổi theo theme: chữ tối trên nền tối ở "Ban đêm". Dùng lớp ad-* (docs/admin-ui.md §1).
  const RAW =
    /(?<![\w-])(?:bg|text|border(?:-[trblxy])?|ring|divide|accent|outline|fill|stroke|from|to|via|shadow|decoration|placeholder|caret)-(?:vtn-[a-z-]+|white|black|(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|pink|rose)-\d+|\[#[0-9a-fA-F]+\])/

  it("không có trong components/admin, lib/admin-kit/ui, app/(admin)", () => {
    const files = execFileSync("find", ["components/admin", "lib/admin-kit/ui", "app/(admin)", "-name", "*.tsx"], { encoding: "utf8" })
      .trim()
      .split("\n")
    expect(files.length).toBeGreaterThan(50)
    const found = files.flatMap((file) =>
      readFileSync(file, "utf8")
        .split("\n")
        .flatMap((line, i) => (RAW.test(line) ? [`${file}:${i + 1} ${RAW.exec(line)?.[0]}`] : [])),
    )
    expect(found).toEqual([])
  })
})
