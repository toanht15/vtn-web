import { expect, test } from "./fixtures"
import { signInAdmin } from "./helpers"

// Đường dẫn có mã % hỏng (link bị cắt khi copy, bot dò) phải là 404, không phải 500 (proxy.ts).
const BROKEN = "%E0%A4%A"

test("mã % hỏng ở trang có slug → 404, vẫn đủ header bảo mật", async ({ request }) => {
  for (const path of ["/khoa-hoc", "/blog", "/lop-hoc-thuc-te", "/media", ""].flatMap((base) => [`${base}/${BROKEN}`, `${base}/%`, `${base}/%FF`])) {
    const response = await request.get(path, { maxRedirects: 0 })
    expect.soft(response.status(), path).toBe(404)
    expect.soft(response.headers()["x-content-type-options"], path).toBe("nosniff")
    expect.soft(response.headers()["referrer-policy"], path).toBe("strict-origin-when-cross-origin")
  }
})

test("khách thấy trang 404 của site, giống mọi đường dẫn không có", async ({ request }) => {
  const heading = async (path: string) => /<h1[^>]*>.*?<\/h1>/.exec(await (await request.get(path)).text())?.[0]
  const expected = await heading("/khong-co-trang-nay")
  expect(expected).toBeTruthy()
  expect(await heading(`/khoa-hoc/${BROKEN}`)).toBe(expected)
})

test("mã % đúng vẫn đi tới trang như cũ", async ({ request }) => {
  expect((await request.get("/khoa-hoc/%71uan-tri-nhan-su")).status()).toBe(200)
  // Tiếng Việt có dấu, dấu % được mã hoá: hợp lệ nhưng không có trang.
  for (const path of ["/khoa-hoc/v%C4%83n-th%C6%B0", "/blog/100%25"]) expect((await request.get(path)).status(), path).toBe(404)
  // Query hỏng không ảnh hưởng trang.
  expect((await request.get(`/blog?x=${BROKEN}`)).status()).toBe(200)
})

test("Trang quản trị: chưa đăng nhập → về đăng nhập; đã đăng nhập → 404, vẫn cấm nhúng iframe và noindex", async ({ page }) => {
  const path = `/admin/khoa-hoc/${BROKEN}`
  const signedOut = await page.request.get(path, { maxRedirects: 0 })
  expect(signedOut.status()).toBe(307)
  expect(signedOut.headers().location).toContain("/admin/dang-nhap")

  await page.goto("/admin")
  await signInAdmin(page)
  await expect(page.getByRole("heading", { name: "Tổng quan" })).toBeVisible()
  const signedIn = await page.request.get(path, { maxRedirects: 0 })
  expect(signedIn.status()).toBe(404)
  expect(signedIn.headers()["x-frame-options"]).toBe("DENY")
  expect(signedIn.headers()["x-robots-tag"]).toBe("noindex, nofollow")
})
