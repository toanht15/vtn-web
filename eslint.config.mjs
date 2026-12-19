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

// ---- Ranh giới Trang quản trị (#155 · production-plan §5, D4) ----
// Admin nằm chung app nhưng phải tách được: site không biết gì về admin; lib/admin-kit (đăng nhập, media,
// nháp/xuất bản…) không biết gì về VTN. Mọi file ngoài khu admin tính là "site".
const ADMIN_AREAS = ["app/(admin)", "app/api/auth", "components/admin", "lib/admin", "lib/admin-kit"]
const inArea = (target, area) => target === area || target.startsWith(`${area}/`) || target.startsWith(`${area}.`)
/** Những gì lib/admin-kit được import trong repo (ngoài chính nó): UI trung tính và helper cn(). */
const ADMIN_KIT_ALLOWED = ["lib/admin-kit", "components/ui", "lib/utils"]
const BOUNDARY_MESSAGES = {
  siteImportsAdmin:
    "Site không import khu admin ({{target}}). Ranh giới: production-plan §5 — admin dùng lại site, không có chiều ngược lại.",
  adminKitImportsApp:
    "lib/admin-kit không biết gì về VTN: không import {{target}}. Truyền thứ cần dùng vào qua tham số từ lib/admin (xem lib/admin-kit/README.md).",
}

// Luật cục bộ: vtn/import-boundaries — option `zone`: "site" hoặc "admin-kit".
const importBoundaries = {
  meta: {
    type: "problem",
    schema: [{ type: "object", properties: { zone: { enum: ["site", "admin-kit"] } }, additionalProperties: false }],
    messages: BOUNDARY_MESSAGES,
  },
  create(context) {
    const zone = context.options[0]?.zone ?? "site"
    const check = (node) => {
      if (!node.source || typeof node.source.value !== "string") return
      const target = projectPath(node.source.value, context.filename)
      if (target === null) return
      if (zone === "site" && ADMIN_AREAS.some((area) => inArea(target, area))) {
        context.report({ node: node.source, messageId: "siteImportsAdmin", data: { target } })
      }
      if (zone === "admin-kit" && !ADMIN_KIT_ALLOWED.some((area) => inArea(target, area))) {
        context.report({ node: node.source, messageId: "adminKitImportsApp", data: { target } })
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
    plugins: { "vtn-boundaries": { rules: { "import-boundaries": importBoundaries } } },
  },
  {
    // Site = mọi file ngoài khu admin. proxy.ts là cửa vào chung của app (chặn /admin khi chưa đăng nhập)
    // nên được import cả hai phía; e2e/ test cả hai phía. Worker nền (lib/db/scripts/worker.ts) là điểm ráp
    // của tiến trình worker: đăng ký cả handler của khu admin (email báo Lead, #170).
    files: ["**/*.{ts,tsx,js,jsx,mjs}"],
    ignores: [...ADMIN_AREAS.map((area) => `${area}/**`), "proxy.ts", "lib/db/scripts/worker.ts", "e2e/**", "eslint.config.mjs"],
    rules: { "vtn-boundaries/import-boundaries": ["error", { zone: "site" }] },
  },
  {
    files: ["lib/admin-kit/**"],
    rules: { "vtn-boundaries/import-boundaries": ["error", { zone: "admin-kit" }] },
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
    // Worktree của các phiên Claude chạy song song (.claude/worktrees/*, gitignore): mỗi cái là cả một bản repo kèm
    // .next riêng. Không bỏ qua thì `pnpm lint` ở checkout chính quét hết chúng, chạy hàng chục phút.
    ".claude/**",
  ]),
])

export default eslintConfig
