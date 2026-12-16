// Chạy bằng `pnpm test:db` trên Postgres thật (xem vitest.db.config.ts, docs/db.md).
// Người dùng (#160): mời → đặt mật khẩu qua link (một lần, có hạn), quên mật khẩu, đổi vai trò, khoá tài khoản.
import { randomBytes } from "node:crypto"

import { eq } from "drizzle-orm"
import postgres from "postgres"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { createFirstAdmin } from "@/lib/admin-kit/auth/bootstrap"
import type { EmailMessage } from "@/lib/admin-kit/email/mailer"
import {
  isPasswordTokenValid,
  issuePasswordToken,
  requestPasswordReset,
  setPasswordWithToken,
} from "@/lib/admin-kit/auth/password-tokens"
import { signInWithPassword } from "@/lib/admin-kit/auth/sign-in"
import { createDb, databaseUrlFromEnv, type Db } from "@/lib/db/client"
import { runMigrations } from "@/lib/db/migrate"
import { auditLog, sessions, users, verifications } from "@/lib/db/schema"

import { createVtnAuth } from "./auth-config"
import { changeRole, getUser, inviteUser, listUsers, resendInvite, setLocked } from "./users"

const serverUrl = process.env.TEST_DATABASE_URL || databaseUrlFromEnv()
const testDbName = `vtn_test_${randomBytes(4).toString("hex")}`

let admin: postgres.Sql
let db: Db
let close: () => Promise<void>
let auth: ReturnType<typeof createVtnAuth>
const resetMails: { email: string; token: string }[] = []
const inviteMails: EmailMessage[] = []
const sendEmail = async (message: EmailMessage) => {
  inviteMails.push(message)
}

beforeAll(async () => {
  admin = postgres(serverUrl, { onnotice: () => {} })
  await admin.unsafe(`CREATE DATABASE ${testDbName}`)
  const url = new URL(serverUrl)
  url.pathname = `/${testDbName}`
  ;({ db, close } = createDb(url.toString()))
  await runMigrations(db)
  auth = createVtnAuth(db, [], async ({ user, token }) => {
    if (user.lockedAt) return
    resetMails.push({ email: user.email, token })
  })
})

afterAll(async () => {
  await close?.()
  await admin?.unsafe(`DROP DATABASE IF EXISTS ${testDbName} WITH (FORCE)`)
  await admin?.end()
})

const PASSWORD = "mat-khau-du-dai"
const headers = () => new Headers()
const signIn = (email: string, password = PASSWORD) => signInWithPassword(auth, { email, password, headers: headers() })

/** Mã trong link của email mời cuối cùng. */
function lastInviteToken(): string {
  const message = inviteMails.at(-1)!
  const url = new URL(message.text.match(/https?:\/\/\S+/)![0])
  return url.searchParams.get("token")!
}

let boss: { id: string; name: string }

describe("mời người dùng", () => {
  beforeAll(async () => {
    const result = await createFirstAdmin(auth, { email: "boss@vtn.test", name: "Sếp", password: PASSWORD, role: "admin" }, { production: false })
    boss = { id: result.userId, name: "Sếp" }
  })

  it("tạo tài khoản chưa có mật khẩu, gửi email tiếng Việt có link đặt mật khẩu", async () => {
    const result = await inviteUser({ db, auth, sendEmail }, boss, { name: " Biên Tập ", email: "Bien.Tap@VTN.test", role: "editor" })
    expect(result).toMatchObject({ ok: true, emailSent: true })
    const message = inviteMails.at(-1)!
    expect(message.to).toBe("bien.tap@vtn.test")
    expect(message.subject).toContain("Lời mời")
    expect(message.text).toContain("Biên tập viên")
    expect(message.text).toMatch(/\/admin\/dat-mat-khau\?token=\w+&loai=moi/)
    const user = (await listUsers(db)).find((u) => u.email === "bien.tap@vtn.test")!
    expect(user).toMatchObject({ name: "Biên Tập", role: "editor", status: "invited" })
    // Chưa có mật khẩu → chưa đăng nhập được.
    expect(await signIn("bien.tap@vtn.test")).toEqual({ ok: false, reason: "invalid" })
    expect(await db.$count(auditLog, eq(auditLog.action, "invite"))).toBe(1)
  })

  it("mã chỉ lưu dạng băm trong DB", async () => {
    const token = lastInviteToken()
    const rows = await db.select({ identifier: verifications.identifier }).from(verifications)
    expect(rows.some((r) => r.identifier.includes(token))).toBe(false)
  })

  it("email đã có tài khoản hay dữ liệu sai → lỗi theo ô, không tạo thêm", async () => {
    const before = await db.$count(users)
    expect(await inviteUser({ db, auth, sendEmail }, boss, { name: "X", email: "bien.tap@vtn.test", role: "editor" })).toEqual({
      ok: false,
      fieldErrors: { email: "Email này đã có tài khoản." },
    })
    const bad = await inviteUser({ db, auth, sendEmail }, boss, { name: "", email: "khong-phai-email", role: "owner" })
    expect(bad.ok ? null : Object.keys(bad.fieldErrors).sort()).toEqual(["email", "name", "role"])
    expect(await db.$count(users)).toBe(before)
  })

  it("đặt mật khẩu qua link → đăng nhập được; link dùng lần hai bị từ chối", async () => {
    const token = lastInviteToken()
    expect(await isPasswordTokenValid(auth, token)).toBe(true)
    expect(await setPasswordWithToken(auth, { token, password: PASSWORD, confirm: "khac-han-roi" })).toEqual({ ok: false, reason: "mismatch" })
    expect(await setPasswordWithToken(auth, { token, password: "ngan", confirm: "ngan" })).toEqual({ ok: false, reason: "too-short" })
    expect(await setPasswordWithToken(auth, { token, password: PASSWORD, confirm: PASSWORD })).toEqual({ ok: true })
    expect(await signIn("bien.tap@vtn.test")).toEqual({ ok: true })
    expect(await isPasswordTokenValid(auth, token)).toBe(false)
    expect(await setPasswordWithToken(auth, { token, password: "mat-khau-moi-khac", confirm: "mat-khau-moi-khac" })).toEqual({
      ok: false,
      reason: "invalid-token",
    })
    const user = (await listUsers(db)).find((u) => u.email === "bien.tap@vtn.test")!
    expect(user.status).toBe("active")
  })

  it("link hết hạn → không dùng được", async () => {
    const user = (await listUsers(db)).find((u) => u.email === "bien.tap@vtn.test")!
    const token = await issuePasswordToken(auth, user.id, -1)
    expect(await isPasswordTokenValid(auth, token)).toBe(false)
    expect(await setPasswordWithToken(auth, { token, password: PASSWORD, confirm: PASSWORD })).toEqual({ ok: false, reason: "invalid-token" })
  })

  it("gửi lại lời mời: link cũ hết dùng được; người đã đặt mật khẩu thì không gửi lại", async () => {
    await inviteUser({ db, auth, sendEmail }, boss, { name: "Chậm", email: "cham@vtn.test", role: "editor" })
    const oldToken = lastInviteToken()
    const cham = (await listUsers(db)).find((u) => u.email === "cham@vtn.test")!
    expect(await resendInvite({ db, auth, sendEmail }, boss, cham.id)).toEqual({ ok: true, emailSent: true })
    const newToken = lastInviteToken()
    expect(newToken).not.toBe(oldToken)
    expect(await isPasswordTokenValid(auth, oldToken)).toBe(false)
    expect(await isPasswordTokenValid(auth, newToken)).toBe(true)

    const active = (await listUsers(db)).find((u) => u.email === "bien.tap@vtn.test")!
    expect(await resendInvite({ db, auth, sendEmail }, boss, active.id)).toEqual({ ok: false, reason: "not-invited" })
  })

  it("gửi email lỗi → tài khoản vẫn được tạo, báo emailSent: false", async () => {
    const failing = async () => {
      throw new Error("SMTP sập")
    }
    const result = await inviteUser({ db, auth, sendEmail: failing }, boss, { name: "Lỗi", email: "loi@vtn.test", role: "editor" })
    expect(result).toMatchObject({ ok: true, emailSent: false })
  })
})

describe("quên mật khẩu", () => {
  it("email có tài khoản → gửi mã 1 lần; email lạ → im lặng; đặt lại xong phiên cũ bị huỷ", async () => {
    await signIn("bien.tap@vtn.test")
    const user = (await listUsers(db)).find((u) => u.email === "bien.tap@vtn.test")!
    expect(await db.$count(sessions, eq(sessions.userId, user.id))).toBeGreaterThan(0)

    resetMails.length = 0
    await requestPasswordReset(auth, "khong-ai@vtn.test")
    await requestPasswordReset(auth, "khong-phai-email")
    expect(resetMails).toEqual([])

    await requestPasswordReset(auth, "bien.tap@vtn.test")
    expect(resetMails).toHaveLength(1)
    const { token } = resetMails[0]
    expect(await setPasswordWithToken(auth, { token, password: "mat-khau-moi-123", confirm: "mat-khau-moi-123" })).toEqual({ ok: true })
    expect(await db.$count(sessions, eq(sessions.userId, user.id))).toBe(0)
    expect(await signIn("bien.tap@vtn.test")).toEqual({ ok: false, reason: "invalid" })
    expect(await signIn("bien.tap@vtn.test", "mat-khau-moi-123")).toEqual({ ok: true })
    expect(await setPasswordWithToken(auth, { token, password: PASSWORD, confirm: PASSWORD })).toEqual({ ok: false, reason: "invalid-token" })
  })
})

describe("vai trò và khoá tài khoản", () => {
  const editor = async () => (await listUsers(db)).find((u) => u.email === "bien.tap@vtn.test")!

  it("khoá: phiên đang mở bị huỷ, không đăng nhập được, không nhận link đặt lại; mở khoá thì đăng nhập lại được", async () => {
    const user = await editor()
    expect(await signIn(user.email, "mat-khau-moi-123")).toEqual({ ok: true })
    expect(await setLocked(db, boss, user.id, true)).toEqual({ ok: true })
    expect(await db.$count(sessions, eq(sessions.userId, user.id))).toBe(0)
    expect((await getUser(db, user.id))!.status).toBe("locked")
    // Đúng mật khẩu → báo khoá; sai mật khẩu → vẫn câu chung (không lộ tài khoản bị khoá).
    expect(await signIn(user.email, "mat-khau-moi-123")).toEqual({ ok: false, reason: "locked" })
    expect(await signIn(user.email, "sai-mat-khau-roi")).toEqual({ ok: false, reason: "invalid" })
    resetMails.length = 0
    await requestPasswordReset(auth, user.email)
    expect(resetMails).toEqual([])

    expect(await setLocked(db, boss, user.id, false)).toEqual({ ok: true })
    expect(await signIn(user.email, "mat-khau-moi-123")).toEqual({ ok: true })
    expect(await db.$count(auditLog, eq(auditLog.action, "lock"))).toBe(1)
    expect(await db.$count(auditLog, eq(auditLog.action, "unlock"))).toBe(1)
  })

  it("khoá xoá luôn link mời còn hạn", async () => {
    const cham = (await listUsers(db)).find((u) => u.email === "cham@vtn.test")!
    await resendInvite({ db, auth, sendEmail }, boss, cham.id)
    const token = lastInviteToken()
    await setLocked(db, boss, cham.id, true)
    expect(await isPasswordTokenValid(auth, token)).toBe(false)
  })

  it("không tự khoá, không tự đổi vai trò", async () => {
    expect(await setLocked(db, boss, boss.id, true)).toEqual({ ok: false, reason: "self" })
    expect(await changeRole(db, boss, boss.id, "editor")).toEqual({ ok: false, reason: "self" })
  })

  it("không khoá / hạ vai trò Quản trị viên cuối cùng còn dùng được", async () => {
    const user = await editor()
    // Biên tập viên lên Quản trị viên → giờ có 2 Quản trị viên.
    expect(await changeRole(db, boss, user.id, "admin")).toEqual({ ok: true })
    const helper = { id: user.id, name: user.name }
    // Người kia hạ Sếp → được (còn chính họ).
    expect(await changeRole(db, helper, boss.id, "editor")).toEqual({ ok: true })
    // Sếp (giờ là Biên tập viên) không còn quyền ở tầng UI; ở tầng dữ liệu, người kia là Quản trị viên cuối cùng.
    expect(await changeRole(db, boss, helper.id, "editor")).toEqual({ ok: false, reason: "last-admin" })
    expect(await setLocked(db, boss, helper.id, true)).toEqual({ ok: false, reason: "last-admin" })
    // Quản trị viên chưa đặt mật khẩu (mới mời) không tính là "dùng được".
    await inviteUser({ db, auth, sendEmail }, helper, { name: "Mới", email: "moi-admin@vtn.test", role: "admin" })
    expect(await setLocked(db, boss, helper.id, true)).toEqual({ ok: false, reason: "last-admin" })

    expect(await changeRole(db, helper, boss.id, "admin")).toEqual({ ok: true })
    const [row] = await db.select({ detail: auditLog.detail }).from(auditLog).where(eq(auditLog.action, "role-change")).limit(1)
    expect(row.detail).toEqual({ from: "editor", to: "admin" })
  })

  it("vai trò lạ / người không có → lỗi", async () => {
    const user = await editor()
    expect(await changeRole(db, boss, user.id, "owner")).toEqual({ ok: false, reason: "invalid" })
    expect(await setLocked(db, boss, "00000000-0000-0000-0000-000000000000", true)).toEqual({ ok: false, reason: "not-found" })
  })
})
