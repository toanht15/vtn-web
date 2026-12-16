import { ESLint } from "eslint"
import { beforeAll, describe, expect, it } from "vitest"

// Ranh giới import của Trang quản trị (#155, plan §5) chạy đúng cấu hình eslint.config.mjs thật: lint
// đoạn code ảo như thể nó nằm ở đường dẫn đó trong repo, chỉ xét luật vtn-boundaries/import-boundaries.

const RULE = "vtn-boundaries/import-boundaries"
let eslint: ESLint

beforeAll(() => {
  eslint = new ESLint({ cwd: process.cwd() })
})

async function boundaryErrors(filePath: string, code: string): Promise<string[]> {
  const [result] = await eslint.lintText(code, { filePath })
  return result.messages.filter((m) => m.ruleId === RULE).map((m) => m.message)
}

describe("site không import khu admin", () => {
  it.each([
    ["components/site/site-header.tsx", 'import { getAuth } from "@/lib/admin/auth"'],
    ["app/(site)/page.tsx", 'import { createAdminAuth } from "@/lib/admin-kit/auth/create-auth"'],
    ["lib/course-catalog.ts", 'import { ADMIN_NAV } from "./admin/nav"'],
    ["app/(site)/blog/page.tsx", 'import Shell from "@/components/admin/admin-shell"'],
    ["app/sitemap.ts", 'export * from "@/app/(admin)/admin/(khung)/page"'],
  ])("%s ← %s", async (file, code) => {
    expect(await boundaryErrors(file, code)).toHaveLength(1)
  })

  it("site import site, package npm thì không sao", async () => {
    expect(await boundaryErrors("app/(site)/page.tsx", 'import { cn } from "@/lib/utils"\nimport Link from "next/link"')).toEqual([])
  })
})

describe("lib/admin-kit không biết gì về VTN", () => {
  it.each([
    'import { ROLES } from "@/lib/admin/roles"',
    'import { currentCohort } from "@/lib/course-catalog"',
    'import { users } from "@/lib/db/schema"',
    'import { SitePageShell } from "@/components/site/site-page-shell"',
    'import { ROLES } from "../../admin/roles"',
  ])("lib/admin-kit/auth/x.ts ← %s", async (code) => {
    expect(await boundaryErrors("lib/admin-kit/auth/x.ts", code)).toHaveLength(1)
  })

  it("được import chính nó, components/ui, lib/utils và package npm", async () => {
    const code = [
      'import { createAdminAuth } from "./create-auth"',
      'import { safeNextPath } from "@/lib/admin-kit/auth/redirect"',
      'import { Button } from "@/components/ui/button"',
      'import { cn } from "@/lib/utils"',
      'import { betterAuth } from "better-auth"',
    ].join("\n")
    expect(await boundaryErrors("lib/admin-kit/auth/x.ts", code)).toEqual([])
  })
})

describe("khu admin được dùng lại site", () => {
  it("lib/admin import lib/db và nghiệp vụ VTN", async () => {
    const code = 'import { users } from "@/lib/db/schema"\nimport { currentCohort } from "@/lib/course-catalog"'
    expect(await boundaryErrors("lib/admin/x.ts", code)).toEqual([])
  })
})
