import { describe, expect, it } from "vitest"

import { NOINDEX_HEADER, isNoIndexEnv, robotsFor } from "@/lib/site-env"

describe("isNoIndexEnv", () => {
  it.each([
    [{ APP_ENV: "staging" }, true],
    [{ APP_ENV: " Staging " }, true],
    [{ APP_ENV: "production" }, false],
    [{ APP_ENV: "development" }, false],
    [{ APP_ENV: "" }, false],
    // Quên đặt APP_ENV (vd trên production) thì KHÔNG được chặn index.
    [{}, false],
  ])("%j → %s", (env, expected) => {
    expect(isNoIndexEnv(env)).toBe(expected)
  })
})

describe("robotsFor", () => {
  it("staging: chặn toàn bộ, không khai báo sitemap", () => {
    expect(robotsFor(true, "https://vtn.vn")).toEqual({ rules: { userAgent: "*", disallow: "/" } })
  })

  it("môi trường khác: cho phép, chặn /api/, có sitemap", () => {
    expect(robotsFor(false, "https://vtn.vn")).toEqual({
      rules: { userAgent: "*", allow: "/", disallow: "/api/" },
      sitemap: "https://vtn.vn/sitemap.xml",
    })
  })
})

describe("NOINDEX_HEADER", () => {
  it("chặn cả index lẫn theo link", () => {
    expect(NOINDEX_HEADER).toEqual({ name: "X-Robots-Tag", value: "noindex, nofollow" })
  })
})
