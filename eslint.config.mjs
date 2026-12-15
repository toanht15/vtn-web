import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTypescript from "eslint-config-next/typescript"

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTypescript,
  {
    // Fixture của Playwright nhận tham số tên `use` — không phải React hook `use`.
    files: ["e2e/**"],
    rules: { "react-hooks/rules-of-hooks": "off" },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Kết quả chạy Playwright (báo cáo HTML, trace) — sinh ra, không phải mã nguồn.
    "playwright-report/**",
    "test-results/**",
    // Bản dựng tham chiếu (HTML/JS tĩnh của khách), không phải mã của site.
    "html/**",
  ]),
])

export default eslintConfig
