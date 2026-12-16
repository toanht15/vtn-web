// Chạy bằng `pnpm test:db` trên Postgres thật (xem vitest.db.config.ts, docs/db.md).
// Đăng nhập Trang quản trị (#155): lệnh tạo Quản trị viên đầu tiên + đăng nhập/phiên qua Better Auth thật.
import { randomBytes } from "node:crypto"

import { eq } from "drizzle-orm"
import postgres from "postgres"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { BootstrapError, createFirstAdmin } from "@/lib/admin-kit/auth/bootstrap"
import { signInWithPassword } from "@/lib/admin-kit/auth/sign-in"
import { createDb, databaseUrlFromEnv, type Db } from "@/lib/db/client"
import { runMigrations } from "@/lib/db/migrate"
import { accounts, sessions, users } from "@/lib/db/schema"

import { createVtnAuth } from "./auth-config"

const serverUrl = process.env.TEST_DATABASE_URL || databaseUrlFromEnv()
const testDbName = `vtn_test_${randomBytes(4).toString("hex")}`

let admin: postgres.Sql
let db: Db
let close: () => Promise<void>
let auth: ReturnType<typeof createVtnAuth>

beforeAll(async () => {
  admin = postgres(serverUrl, { onnotice: () => {} })
  await admin.unsafe(`CREATE DATABASE ${testDbName}`)
  const url = new URL(serverUrl)
  url.pathname = `/${testDbName}`
  ;({ db, close } = createDb(url.toString()))
  await runMigrations(db)
  auth = createVtnAuth(db)
})

afterAll(async () => {
  await close?.()
  await admin?.unsafe(`DROP DATABASE IF EXISTS ${testDbName} WITH (FORCE)`)
  await admin?.end()
})

const FIRST = { email: "Chu.Nhiem@Example.com", name: "Chủ nhiệm", password: "mat-khau-du-dai", role: "admin" }

describe("tạo Quản trị viên đầu tiên", () => {
  it("tạo người dùng vai trò admin, email chữ thường, mật khẩu đã băm", async () => {
    const result = await createFirstAdmin(auth, FIRST, { production: true })
    expect(result.status).toBe("created")
    const [user] = await db.select().from(users).where(eq(users.email, "chu.nhiem@example.com"))
    expect(user).toMatchObject({ name: "Chủ nhiệm", role: "admin", emailVerified: true })
    const [account] = await db.select().from(accounts).where(eq(accounts.userId, user.id))
    expect(account.providerId).toBe("credential")
    expect(account.password).toBeTruthy()
    expect(account.password).not.toContain(FIRST.password)
  })

  it("idempotent: chạy lại cùng email không tạo thêm, không đổi mật khẩu", async () => {
    const result = await createFirstAdmin(auth, { ...FIRST, password: "mat-khau-khac-han" }, { production: true })
    expect(result.status).toBe("exists")
    expect(await db.$count(users)).toBe(1)
  })

  it("production + DB đã có người dùng → từ chối email mới", async () => {
    await expect(
      createFirstAdmin(auth, { ...FIRST, email: "nguoi-khac@example.com" }, { production: true }),
    ).rejects.toBeInstanceOf(BootstrapError)
    expect(await db.$count(users)).toBe(1)
  })

  it("ngoài production thì tạo thêm được; mật khẩu ngắn bị từ chối", async () => {
    await expect(
      createFirstAdmin(auth, { ...FIRST, email: "ngan@example.com", password: "ngan" }, { production: false }),
    ).rejects.toThrow(/ít nhất/)
    const result = await createFirstAdmin(auth, { ...FIRST, email: "dev@example.com" }, { production: false })
    expect(result.status).toBe("created")
  })
})

describe("đăng nhập", () => {
  it("đúng mật khẩu → tạo phiên; sai mật khẩu hay email lạ → cùng một lỗi", async () => {
    const headers = new Headers()
    expect(await signInWithPassword(auth, { email: FIRST.email, password: FIRST.password, headers })).toEqual({ ok: true })
    expect(await db.$count(sessions)).toBe(1)

    for (const [email, password] of [
      [FIRST.email, "sai-mat-khau-roi"],
      ["khong-co@example.com", FIRST.password],
    ]) {
      expect(await signInWithPassword(auth, { email, password, headers })).toEqual({ ok: false, reason: "invalid" })
    }
    expect(await signInWithPassword(auth, { email: "", password: "", headers })).toEqual({ ok: false, reason: "missing" })
  })

  it("vượt rate-limit → không thử mật khẩu", async () => {
    const result = await signInWithPassword(
      auth,
      { email: FIRST.email, password: FIRST.password, headers: new Headers() },
      { rateLimit: async () => false },
    )
    expect(result).toEqual({ ok: false, reason: "rate-limited" })
  })
})
