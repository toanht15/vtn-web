import { resolve } from "node:path"
import { defineConfig } from "vitest/config"

// Test harness đầu tiên của dự án (xem PRD #62). Hàm thuần, môi trường Node.
export default defineConfig({
  resolve: {
    alias: {
      "@": resolve(__dirname, "."),
    },
  },
  test: {
    environment: "node",
    include: ["lib/**/*.test.ts"],
  },
})
