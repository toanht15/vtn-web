import { rmSync } from "node:fs"

import { defineConfig, devices } from "@playwright/test"

// Smoke E2E (issue #121): lưới an toàn cho các luồng chính trước đợt tách seam dữ liệu (D17).
// Chạy trên BẢN PRODUCTION BUILD (`next start`) — luôn `pnpm build` trước `pnpm test:e2e`.
// Mạng: e2e/fixtures.ts chặn mọi host ngoài site và chặn sẵn /api/chat, /api/lead;
// không test nào gọi Gemini, Apps Script hay Cloudflare thật (script Turnstile giả: e2e/turnstile.ts).

// Site đọc Khoá học từ Postgres (#128): server của test cần một DB đã migrate + seed — `DATABASE_URL`
// trong môi trường, hoặc POSTGRES_* trong .env (xem docs/db.md). CI chạy service postgres rồi seed trước.
// Xoá Data Cache của lần chạy trước (unstable_cache ghi ở .next/cache/fetch-cache, CI còn cache cả thư mục
// .next/cache giữa các lượt): test luôn thấy đúng dữ liệu đang có trong DB.
// Chỉ ở tiến trình chính: worker cũng nạp lại file config này, lúc server test đang dùng cache.
if (!process.env.TEST_WORKER_INDEX) rmSync(".next/cache/fetch-cache", { recursive: true, force: true })

const PORT = Number(process.env.E2E_PORT ?? 3100)
const baseURL = `http://127.0.0.1:${PORT}`
const isCI = Boolean(process.env.CI)

export default defineConfig({
  testDir: "./e2e",
  // Chuẩn bị DB cho E2E (e2e/global-setup.ts): khoá Ngừng tuyển cho test trang khoá, Quản trị viên E2E.
  globalSetup: "./e2e/global-setup.ts",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: isCI ? 2 : undefined,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : [["list"], ["html", { open: "never" }]],
  timeout: 30_000,
  expect: { timeout: 7_000 },
  use: {
    baseURL,
    locale: "vi-VN",
    timezoneId: "Asia/Ho_Chi_Minh",
    // Lỗi → giữ trace + ảnh chụp để xem lại (CI tải lên thành artifact).
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "desktop",
      testIgnore: /\.mobile\.spec\.ts$/,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      // Khung điện thoại 375px (Ô tìm kiếm dính đáy, menu ngăn kéo, popup co theo màn hình).
      name: "mobile-375",
      testMatch: /\.mobile\.spec\.ts$/,
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 375, height: 812 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  webServer: {
    command: `pnpm start --hostname 127.0.0.1 --port ${PORT}`,
    // Chờ /api/health (chỉ `select 1`), không chờ một trang: trang đọc nội dung sẽ nạp Data Cache trước khi
    // e2e/global-setup.ts kịp đổi DB.
    url: `${baseURL}/api/health`,
    // Luôn tự bật server (không dùng lại server đang chạy trên cổng này): chắc chắn đúng bản build
    // vừa tạo và env khoá rỗng ở dưới. Cổng bận → Playwright báo lỗi thay vì test nhầm server.
    reuseExistingServer: false,
    timeout: 60_000,
    stdout: "ignore",
    stderr: "pipe",
    env: {
      // Ghi đè .env.local (nếu có): server của test không bao giờ có khoá thật.
      GEMINI_API_KEY: "",
      LEAD_SHEET_WEBHOOK_URL: "",
      // Đăng nhập Trang quản trị: khoá ký cookie chỉ dùng cho test; URL http → cookie không có cờ Secure.
      BETTER_AUTH_SECRET: "e2e-only-secret-not-for-any-real-environment",
      BETTER_AUTH_URL: baseURL,
      // Email (#160) luôn đi SMTP tới Mailpit, bất kể .env máy dev (không bao giờ Resend thật); E2E đọc thư qua
      // API của Mailpit (e2e/mailpit.ts). Máy dev: `docker compose -f compose.yaml -f compose.dev.yaml up -d mailpit`.
      RESEND_API_KEY: "",
      SMTP_HOST: "127.0.0.1",
      SMTP_PORT: process.env.MAILPIT_SMTP_PORT ?? "1025",
      SMTP_USER: "",
      EMAIL_FROM: "VTN E2E <e2e@vtn.test>",
      // Turnstile (#131) luôn BẬT với khoá test chính thức của Cloudflare (sitekey/secret "luôn qua", công khai),
      // bất kể .env máy dev — form và Trợ lý luôn chạy đúng nhánh có token như production.
      TURNSTILE_SITE_KEY: "1x00000000000000000000AA",
      TURNSTILE_SECRET_KEY: "1x0000000000000000000000000000000AA",
      NEXT_TELEMETRY_DISABLED: "1",
      // Ảnh upload của Thư viện ảnh (#162) ghi vào thư mục riêng, không lẫn ảnh dev (.media bị gitignore).
      MEDIA_STORAGE: "local",
      MEDIA_DIR: ".media/e2e",
    },
  },
})
