import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTypescript from "eslint-config-next/typescript"
import path from "node:path"

// ---- Seam dữ liệu (#124, #125 · production-plan D17) ----
// Component client nhận dữ liệu qua props/context từ server (lib/content.ts); không import thẳng
// dữ liệu nội dung — nếu không, cả nội dung bị đóng vào JS trình duyệt và không đổi được sang DB.
const DATA_MODULES = ["lib/site-data", "lib/data", "lib/content", "lib/search-index"]
const DATA_IMPORT_MESSAGE =
  "Component client không import dữ liệu nội dung. Đọc ở server component qua lib/content.ts rồi truyền xuống bằng props (xem AGENTS.md → Seam dữ liệu)."
const ROOT = import.meta.dirname

/** "@/lib/data/blog" hoặc "../../lib/data/blog" → "lib/data/blog" (tính từ gốc repo); import khác → null. */
function projectPath(specifier, filename) {
  if (specifier.startsWith("@/")) return specifier.slice(2)
  if (specifier.startsWith(".")) return path.relative(ROOT, path.resolve(path.dirname(filename), specifier)).split(path.sep).join("/")
  return null
}

const isDataModule = (target) =>
  target !== null && DATA_MODULES.some((mod) => target === mod || target.startsWith(`${mod}/`) || target === `${mod}.ts`)

// Luật cục bộ: file có chỉ thị "use client" (ở bất kỳ thư mục nào) không import module dữ liệu.
const noDataInClient = {
  meta: { type: "problem", schema: [], messages: { data: DATA_IMPORT_MESSAGE } },
  create(context) {
    const body = context.sourceCode.ast.body
    const isClient = body.some((node) => node.type === "ExpressionStatement" && node.directive === "use client")
    if (!isClient) return {}
    const check = (node) => {
      if (node.source && typeof node.source.value === "string" && isDataModule(projectPath(node.source.value, context.filename))) {
        context.report({ node: node.source, messageId: "data" })
      }
    }
    return { ImportDeclaration: check, ExportNamedDeclaration: check, ExportAllDeclaration: check, ImportExpression: check }
  },
}

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTypescript,
  {
    // components/** đã có no-restricted-imports bên dưới — tránh báo hai lần.
    ignores: ["components/**"],
    plugins: { vtn: { rules: { "no-data-in-client": noDataInClient } } },
    rules: { "vtn/no-data-in-client": "error" },
  },
  {
    // components/ là UI — kể cả file không có "use client" (vd lead-consent) vẫn bị file client import.
    files: ["components/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: DATA_MODULES.flatMap((mod) => [`@/${mod}`, `@/${mod}/*`, `**/${mod}`, `**/${mod}/*`]),
              message: DATA_IMPORT_MESSAGE,
            },
          ],
        },
      ],
    },
  },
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
