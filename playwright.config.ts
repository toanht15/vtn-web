import { defineConfig, devices } from "@playwright/test"

// Smoke E2E (issue #121): lưới an toàn cho các luồng chính trước đợt tách seam dữ liệu (D17).
// Chạy trên BẢN PRODUCTION BUILD (`next start`) — luôn `pnpm build` trước `pnpm test:e2e`.
// Mạng: e2e/fixtures.ts chặn mọi host ngoài site và chặn sẵn /api/chat, /api/lead;
// không test nào gọi Gemini hay Apps Script thật.

const PORT = Number(process.env.E2E_PORT ?? 3100)
const baseURL = `http://127.0.0.1:${PORT}`
const isCI = Boolean(process.env.CI)

export default defineConfig({
  testDir: "./e2e",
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
    url: baseURL,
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
      NEXT_TELEMETRY_DISABLED: "1",
    },
  },
})
