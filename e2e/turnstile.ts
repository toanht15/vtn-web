import type { BrowserContext } from "@playwright/test"

import { TURNSTILE_SCRIPT_URL } from "@/lib/turnstile-shared"

// Cloudflare Turnstile trong E2E (#131).
// Server của test chạy với KHOÁ TEST chính thức của Cloudflare (playwright.config.ts → webServer.env), nên
// trang luôn render widget và form/Trợ lý luôn gửi kèm token — đúng như production.
// Script thật ở challenges.cloudflare.com KHÔNG được tải: fixture chặn mọi host ngoài site, và route dưới đây
// trả một script giả thay cho api.js. Script giả cấp token ngay (như sitekey test "luôn qua") và cấp token
// MỚI sau mỗi reset() — test kiểm được form gửi token, và token dùng một lần.
// /api/lead và /api/chat luôn được giả lập trong E2E, nên server không bao giờ gọi siteverify thật.

/** Token thứ n (1, 2, …) mà widget giả cấp trong một trang. */
export const e2eTurnstileToken = (n: number) => `e2e-turnstile-token-${n}`

/** Tên ô kiểm giả, hiện ra khi test bật cờ `window.e2eTurnstileInteractive`. */
export const E2E_TURNSTILE_CHECKBOX = "Xác nhận bạn là con người"

const FAKE_TURNSTILE_SCRIPT = `(() => {
  let issued = 0
  let nextId = 0
  const widgets = new Map()
  const containers = new Map()
  const issue = (id) => {
    const stalled = !navigator.onLine || window.e2eTurnstileStalled
    setTimeout(() => {
      // Mất mạng, hoặc test bật cờ treo: im lặng, KHÔNG gọi error-callback — đúng như widget thật (#214).
      if (stalled) return
      const options = widgets.get(id)
      if (!options) return
      const pass = () => options.callback("e2e-turnstile-token-" + ++issued)
      if (!window.e2eTurnstileInteractive) return pass()
      // Test bật cờ: Cloudflare bắt khách bấm ô kiểm rồi mới cấp token.
      options["before-interactive-callback"]()
      const box = document.createElement("button")
      box.type = "button"
      box.textContent = "${E2E_TURNSTILE_CHECKBOX}"
      box.onclick = () => { box.remove(); options["after-interactive-callback"](); pass() }
      containers.get(id).append(box)
    }, 50)
  }
  window.turnstile = {
    render(container, options) {
      const id = "e2e-widget-" + ++nextId
      widgets.set(id, options)
      containers.set(id, container)
      issue(id)
      return id
    },
    reset(id) { issue(id) },
    remove(id) { widgets.delete(id) },
  }
})()`

/** Thay script Turnstile thật bằng script giả. Gọi SAU route chặn host ngoài (route gắn sau được ưu tiên). */
export async function fakeTurnstile(context: BrowserContext) {
  const scriptUrl = new URL(TURNSTILE_SCRIPT_URL)
  await context.route(
    (url) => url.origin === scriptUrl.origin && url.pathname === scriptUrl.pathname,
    (route) => route.fulfill({ contentType: "text/javascript", body: FAKE_TURNSTILE_SCRIPT }),
  )
}
