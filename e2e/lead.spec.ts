import type { Locator, Page } from "@playwright/test"

import { LEAD_MESSAGES, LEAD_SEND_TIMEOUT_MS } from "@/lib/lead"
import { AA_NORMAL_TEXT } from "@/lib/palette"
import { companyInfo } from "@/lib/site-data"
import { TURNSTILE_FIELD, TURNSTILE_SCRIPT_URL } from "@/lib/turnstile-shared"

import { expect, test } from "./fixtures"
import { callbackForm, consultDialog, fixNameThenPressOnce, renderedContrast, siteFooter } from "./helpers"
import { E2E_TURNSTILE_CHECKBOX, e2eTurnstileToken } from "./turnstile"

// Popup "Nhận tư vấn ngay" (CONTEXT.md → Lead). /api/lead bị chặn ở tầng mạng — không ghi DB.

function openFromFooter(page: Page) {
  return siteFooter(page).getByRole("button", { name: "NHẬN TƯ VẤN NGAY" }).click()
}

test("gửi Popup Nhận tư vấn ngay hợp lệ → thấy màn đã gửi", async ({ page }) => {
  const leads: Record<string, unknown>[] = []
  await page.route("**/api/lead", async (route) => {
    leads.push(route.request().postDataJSON())
    await route.fulfill({ json: { ok: true } })
  })
  await page.goto("/")
  const openedAt = Date.now()
  await openFromFooter(page)

  const dialog = consultDialog(page)
  await expect(dialog).toBeVisible()
  await dialog.getByLabel("Họ và tên", { exact: true }).fill("Nguyễn Văn E2E")
  await dialog.getByLabel("Số điện thoại", { exact: true }).fill("0901234567")
  await dialog.getByRole("button", { name: "NHẬN TƯ VẤN NGAY" }).click()

  await expect(dialog.getByRole("status")).toContainText("Đã nhận!")
  expect(leads).toHaveLength(1)
  expect(leads[0]).toMatchObject({ name: "Nguyễn Văn E2E", phone: "0901234567", source: "Trang chủ · Chân trang" })
  // Bằng chứng đồng ý (D22): lúc popup cùng dòng LeadConsent hiện ra, trước lúc bấm gửi.
  const consentShownAt = Date.parse(String(leads[0].consentShownAt))
  expect(consentShownAt).toBeGreaterThanOrEqual(openedAt - 1000)
  expect(consentShownAt).toBeLessThanOrEqual(Date.now())
  // Turnstile (#131): Lead gửi kèm token của widget.
  expect(leads[0][TURNSTILE_FIELD]).toBe(e2eTurnstileToken(1))
})

test("Popup Nhận tư vấn ngay: dữ liệu sai → báo lỗi từng ô, không gửi", async ({ page }) => {
  let sent = 0
  await page.route("**/api/lead", async (route) => {
    sent += 1
    await route.fulfill({ json: { ok: true } })
  })
  await page.goto("/lien-he")
  await openFromFooter(page)

  const dialog = consultDialog(page)
  const name = dialog.getByLabel("Họ và tên", { exact: true })
  const phone = dialog.getByLabel("Số điện thoại", { exact: true })
  const email = dialog.getByLabel("Email", { exact: true })
  await name.fill("A")
  await phone.fill("123")
  await email.fill("khong-phai-email")
  await dialog.getByRole("button", { name: "NHẬN TƯ VẤN NGAY" }).click()

  await expect(dialog.getByText(LEAD_MESSAGES.name)).toBeVisible()
  await expect(dialog.getByText(LEAD_MESSAGES.phone)).toBeVisible()
  await expect(dialog.getByText(LEAD_MESSAGES.email)).toBeVisible()
  await expect(name).toHaveAttribute("aria-invalid", "true")
  await expect(phone).toHaveAttribute("aria-invalid", "true")
  await expect(email).toHaveAttribute("aria-invalid", "true")
  // Con trỏ nhảy về ô sai đầu tiên, dữ liệu đã gõ giữ nguyên.
  await expect(name).toBeFocused()
  await expect(phone).toHaveValue("123")
  await expect(dialog.getByRole("status")).toHaveCount(0)
  expect(sent).toBe(0)
})

test("Popup Nhận tư vấn ngay: máy chủ báo gửi quá nhiều lần (429) → hiện đúng thông báo, giữ form", async ({ page }) => {
  await page.route("**/api/lead", (route) => route.fulfill({ status: 429, json: { ok: false, error: "rate-limited" } }))
  await page.goto("/")
  await openFromFooter(page)

  const dialog = consultDialog(page)
  await dialog.getByLabel("Họ và tên", { exact: true }).fill("Nguyễn Văn E2E")
  await dialog.getByLabel("Số điện thoại", { exact: true }).fill("0901234567")
  await dialog.getByRole("button", { name: "NHẬN TƯ VẤN NGAY" }).click()

  await expect(dialog.getByRole("alert")).toHaveText(LEAD_MESSAGES.rateLimited)
  await expect(dialog.getByRole("status")).toHaveCount(0)
  await expect(dialog.getByLabel("Họ và tên", { exact: true })).toHaveValue("Nguyễn Văn E2E")
})

test("Form Gọi lại cho tôi (/khoa-hoc): token Turnstile bị từ chối (403) → báo lỗi; gửi lại dùng token mới", async ({ page }) => {
  const tokens: unknown[] = []
  await page.route("**/api/lead", async (route) => {
    tokens.push(route.request().postDataJSON()[TURNSTILE_FIELD])
    await route.fulfill(
      tokens.length === 1 ? { status: 403, json: { ok: false, error: "challenge-failed" } } : { json: { ok: true } },
    )
  })
  await page.goto("/khoa-hoc")

  const form = page.locator("form").filter({ has: page.getByRole("button", { name: "GỌI LẠI CHO TÔI" }) })
  await form.getByLabel("Họ và tên", { exact: true }).fill("Nguyễn Văn E2E")
  await form.getByLabel("Số điện thoại", { exact: true }).fill("0901234567")
  await form.getByRole("button", { name: "GỌI LẠI CHO TÔI" }).click()
  await expect(form.getByRole("alert")).toHaveText(LEAD_MESSAGES.sendFailed)

  await form.getByRole("button", { name: "GỌI LẠI CHO TÔI" }).click()
  await expect(page.getByRole("status")).toContainText("Đã nhận!")
  // Token dùng một lần: lần gửi sau mang token mới của widget.
  expect(tokens).toEqual([e2eTurnstileToken(1), e2eTurnstileToken(2)])
})

test("Form Gọi lại cho tôi (/khoa-hoc): máy chủ báo gửi quá nhiều lần (429) → hiện đúng thông báo", async ({ page }) => {
  await page.route("**/api/lead", (route) => route.fulfill({ status: 429, json: { ok: false, error: "rate-limited" } }))
  await page.goto("/khoa-hoc")

  const form = page.locator("form").filter({ has: page.getByRole("button", { name: "GỌI LẠI CHO TÔI" }) })
  await form.getByLabel("Họ và tên", { exact: true }).fill("Nguyễn Văn E2E")
  await form.getByLabel("Số điện thoại", { exact: true }).fill("0901234567")
  await form.getByRole("button", { name: "GỌI LẠI CHO TÔI" }).click()

  await expect(form.getByRole("alert")).toHaveText(LEAD_MESSAGES.rateLimited)
  await expect(form.getByLabel("Họ và tên", { exact: true })).toHaveValue("Nguyễn Văn E2E")
})

// #214: mất mạng lúc gửi → widget Turnstile reset hụt; có mạng lại thì bấm gửi phải được, không treo 30 giây.
for (const { name, stall, recover, within } of [
  {
    name: "trình duyệt báo có mạng lại → token mới xin ngay",
    stall: (page: Page) => page.context().setOffline(true),
    recover: (page: Page) => page.context().setOffline(false),
    within: 5_000,
  },
  {
    // Wi-Fi vẫn nối nhưng không ra Internet: không có sự kiện online/offline nào.
    name: "trình duyệt không biết mất mạng → tự xin lại khi widget treo",
    stall: (page: Page) => page.evaluate(() => void Object.assign(window, { e2eTurnstileStalled: true })),
    recover: (page: Page) => page.evaluate(() => void Object.assign(window, { e2eTurnstileStalled: false })),
    within: 15_000,
  },
]) {
  test(`Form Gọi lại: mất mạng lúc gửi, ${name}`, async ({ page }) => {
    let down = false
    const tokens: unknown[] = []
    await page.route("**/api/lead", async (route) => {
      if (down) return route.abort("internetdisconnected")
      tokens.push(route.request().postDataJSON()[TURNSTILE_FIELD])
      await route.fulfill({ json: { ok: true } })
    })
    await page.goto("/khoa-hoc")
    await page.waitForFunction(() => "turnstile" in window)

    const form = callbackForm(page)
    const submit = form.getByRole("button", { name: "GỌI LẠI CHO TÔI" })
    await form.getByLabel("Họ và tên", { exact: true }).fill("Nguyễn Văn E2E")
    await form.getByLabel("Số điện thoại", { exact: true }).fill("0901234567")
    down = true
    await page.waitForTimeout(200) // Widget giả cấp token đầu sau 50ms.
    await stall(page)
    await submit.click()
    await expect(form.getByRole("alert")).toHaveText(LEAD_MESSAGES.sendFailed)

    down = false
    await recover(page)
    await submit.click()
    await expect(page.getByRole("status")).toContainText("Đã nhận!", { timeout: within })
    expect(tokens).toEqual([e2eTurnstileToken(2)])
  })
}

// #245: khách bấm gửi khi token chưa về rồi rời form → Lead vẫn tới server, hoặc khách biết là chưa gửi.
/** Script Turnstile chưa tải xong cho tới khi gọi hàm trả về (mạng chậm). */
async function holdTurnstileScript(page: Page) {
  let release = () => {}
  const held = new Promise<void>((resolve) => (release = resolve))
  await page.route(TURNSTILE_SCRIPT_URL, async (route) => {
    await held
    await route.fallback()
  })
  return release
}

async function submitWhileWaiting(form: Locator, buttonName: string) {
  await form.getByLabel("Họ và tên", { exact: true }).fill("Nguyễn Văn E2E")
  await form.getByLabel("Số điện thoại", { exact: true }).fill("0901234567")
  await form.getByRole("button", { name: buttonName }).click()
  await expect(form.getByRole("button", { name: "ĐANG GỬI…" })).toBeVisible()
}

const unsentNotice = (page: Page) => page.getByRole("alert").filter({ hasText: LEAD_MESSAGES.unsent })

for (const { name, path, leave } of [
  {
    name: "đóng popup",
    path: "/",
    leave: async (page: Page) => {
      await page.keyboard.press("Escape")
      await expect(consultDialog(page)).toHaveCount(0)
    },
  },
  {
    name: "đổi danh mục ở /khoa-hoc",
    path: "/khoa-hoc",
    leave: async (page: Page) => {
      await page.getByRole("button", { name: "Danh mục tiếp theo" }).click()
      await expect(callbackForm(page).getByRole("button", { name: "GỌI LẠI CHO TÔI" })).toBeVisible()
    },
  },
]) {
  const open = async (page: Page) => {
    if (path === "/khoa-hoc") {
      // Form có sẵn trong trang nên script bị giữ chặn luôn sự kiện load: không chờ load, chờ form xin script
      // (= React đã gắn xong).
      const requested = page.waitForRequest(TURNSTILE_SCRIPT_URL)
      await page.goto(path, { waitUntil: "commit" })
      await requested
      return submitWhileWaiting(page.locator("form").filter({ has: page.getByLabel("Họ và tên", { exact: true }) }), "GỌI LẠI CHO TÔI")
    }
    await page.goto(path)
    await openFromFooter(page)
    await submitWhileWaiting(consultDialog(page), "NHẬN TƯ VẤN NGAY")
  }

  test(`Bấm gửi khi token chưa về rồi ${name} → Lead vẫn được gửi kèm token (#245)`, async ({ page }) => {
    const leads: Record<string, unknown>[] = []
    await page.route("**/api/lead", async (route) => {
      leads.push(route.request().postDataJSON())
      await route.fulfill({ json: { ok: true } })
    })
    const release = await holdTurnstileScript(page)
    await open(page)
    await leave(page)
    release()

    await expect.poll(() => leads.length).toBe(1)
    expect(leads[0]).toMatchObject({ name: "Nguyễn Văn E2E", phone: "0901234567" })
    expect(leads[0][TURNSTILE_FIELD]).toMatch(/^e2e-turnstile-token-/)
    await expect(unsentNotice(page)).toHaveCount(0)
  })

  test(`Bấm gửi khi token chưa về rồi ${name}, gửi lỗi → khách được báo là chưa gửi (#245)`, async ({ page }) => {
    await page.route("**/api/lead", (route) => route.fulfill({ status: 503, json: { ok: false, error: "unavailable" } }))
    const release = await holdTurnstileScript(page)
    await open(page)
    await leave(page)
    release()

    const notice = unsentNotice(page)
    await expect(notice).toBeVisible()
    await expect(notice.getByRole("link", { name: companyInfo.hotline })).toBeVisible()
    await notice.getByRole("button", { name: "Đóng thông báo" }).click()
    await expect(notice).toHaveCount(0)
  })
}

test("Đóng popup khi đang gửi mà Cloudflare đòi bấm ô kiểm → ô kiểm hiện ngoài popup, bấm xong Lead được gửi (#245)", async ({ page }) => {
  const tokens: unknown[] = []
  await page.route("**/api/lead", async (route) => {
    tokens.push(route.request().postDataJSON()[TURNSTILE_FIELD])
    await route.fulfill({ json: { ok: true } })
  })
  await page.addInitScript(() => void Object.assign(window, { e2eTurnstileInteractive: true }))
  await page.goto("/")
  await openFromFooter(page)
  await submitWhileWaiting(consultDialog(page), "NHẬN TƯ VẤN NGAY")
  await expect(consultDialog(page).getByRole("button", { name: E2E_TURNSTILE_CHECKBOX })).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(consultDialog(page)).toHaveCount(0)

  await expect(page.getByText(LEAD_MESSAGES.confirmHuman)).toBeVisible()
  await page.getByRole("button", { name: E2E_TURNSTILE_CHECKBOX }).click()
  await expect.poll(() => tokens).toEqual([e2eTurnstileToken(1)])
  await expect(page.getByText(LEAD_MESSAGES.confirmHuman)).toHaveCount(0)
})

// #247: /api/lead nhận kết nối nhưng không trả lời.
for (const { name, path, button } of [
  { name: "Popup", path: "/", button: "NHẬN TƯ VẤN NGAY" },
  { name: "Form Gọi lại", path: "/khoa-hoc", button: "GỌI LẠI CHO TÔI" },
]) {
  test(`${name}: server không trả lời → hết hạn thì báo lỗi, giữ dữ liệu, gửi lại được (#247)`, async ({ page }) => {
    const tokens: unknown[] = []
    await page.route("**/api/lead", async (route) => {
      tokens.push(route.request().postDataJSON()[TURNSTILE_FIELD])
      // Lần đầu: để treo, không fulfill.
      if (tokens.length > 1) await route.fulfill({ json: { ok: true } })
    })
    await page.clock.install()
    await page.goto(path)
    if (path === "/") await openFromFooter(page)
    const form = page.locator("form").filter({ has: page.getByLabel("Họ và tên", { exact: true }) })
    await submitWhileWaiting(form, button)
    await expect.poll(() => tokens.length).toBe(1)

    await page.clock.fastForward(LEAD_SEND_TIMEOUT_MS)
    await expect(form.getByRole("alert")).toHaveText(LEAD_MESSAGES.sendFailed)
    await expect(form.getByLabel("Số điện thoại", { exact: true })).toHaveValue("0901234567")

    await form.getByRole("button", { name: button }).click()
    await expect(page.getByRole("status").filter({ hasText: "Đã nhận!" })).toBeVisible()
    expect(tokens).toHaveLength(2)
    expect(tokens[1]).not.toBe(tokens[0])
  })
}

// #213: sửa ô đang báo lỗi rồi bấm gửi — dòng lỗi biến mất không được đẩy nút ra khỏi con trỏ.
for (const at of [0.5, 0.85]) {
  test(`Popup: sửa ô lỗi rồi bấm gửi một lần (chuột, ${at * 100}% chiều cao nút) → đã gửi`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 1000 })
    await page.route("**/api/lead", (route) => route.fulfill({ json: { ok: true } }))
    await page.goto("/")
    await openFromFooter(page)

    await fixNameThenPressOnce(page, consultDialog(page), "NHẬN TƯ VẤN NGAY", "mouse", at)
    await expect(consultDialog(page).getByRole("status")).toContainText("Đã nhận!")
  })

  test(`Form Gọi lại: sửa ô lỗi rồi bấm gửi một lần (chuột, ${at * 100}% chiều cao nút) → đã gửi`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 1000 })
    await page.route("**/api/lead", (route) => route.fulfill({ json: { ok: true } }))
    await page.goto("/khoa-hoc")

    await fixNameThenPressOnce(page, callbackForm(page), "GỌI LẠI CHO TÔI", "mouse", at)
    await expect(page.getByRole("status")).toContainText("Đã nhận!")
  })
}

test("Popup ở /gioi-thieu: Nguồn không lặp tên trang (#215)", async ({ page }) => {
  let source: unknown
  await page.route("**/api/lead", async (route) => {
    source = route.request().postDataJSON().source
    await route.fulfill({ json: { ok: true } })
  })
  await page.goto("/gioi-thieu")
  await page.getByRole("button", { name: "NHẬN TƯ VẤN NGAY" }).last().click()

  const dialog = consultDialog(page)
  await dialog.getByLabel("Họ và tên", { exact: true }).fill("Nguyễn Văn E2E")
  await dialog.getByLabel("Số điện thoại", { exact: true }).fill("0901234567")
  await dialog.getByRole("button", { name: "NHẬN TƯ VẤN NGAY" }).click()
  await expect(dialog.getByRole("status")).toContainText("Đã nhận!")
  expect(source).toBe("Giới thiệu · Kết trang")
})

test("Chữ trên nền tím của hai form Lead và thanh danh mục đạt AA (#223)", async ({ page }) => {
  await page.route("**/api/lead", (route) => route.fulfill({ json: { ok: true } }))
  await page.goto("/khoa-hoc")
  const expectReadable = async (target: Locator) => {
    await expect(target).toBeVisible()
    // poll: màu có transition 150ms.
    await expect.poll(() => renderedContrast(target)).toBeGreaterThanOrEqual(AA_NORMAL_TEXT)
  }

  await expectReadable(page.getByRole("button", { pressed: true }).locator("span").first())
  const form = callbackForm(page)
  await expectReadable(form.getByText("Khoá:").getByRole("strong"))
  await form.getByRole("button", { name: "GỌI LẠI CHO TÔI" }).click()
  await expectReadable(form.getByText(LEAD_MESSAGES.name))

  await openFromFooter(page)
  const dialog = consultDialog(page)
  await expectReadable(dialog.getByRole("radio", { name: "Nam", exact: true }))
  await dialog.getByRole("button", { name: "NHẬN TƯ VẤN NGAY" }).click()
  await expectReadable(dialog.getByText(LEAD_MESSAGES.name))
  await dialog.getByLabel("Họ và tên", { exact: true }).fill("Nguyễn Văn E2E")
  await dialog.getByLabel("Số điện thoại", { exact: true }).fill("0901234567")
  await dialog.getByRole("button", { name: "NHẬN TƯ VẤN NGAY" }).click()
  await expectReadable(dialog.getByText("Đã nhận!"))
})

test("Ngày · loại trên thẻ nhật ký đạt AA (#223)", async ({ page }) => {
  await page.goto("/lop-hoc-thuc-te")
  expect(await renderedContrast(page.getByRole("article").locator("small").first())).toBeGreaterThanOrEqual(AA_NORMAL_TEXT)
})
