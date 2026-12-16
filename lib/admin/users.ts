import { and, asc, eq, isNull, ne, sql } from "drizzle-orm"

import { issuePasswordToken, revokePasswordTokens } from "@/lib/admin-kit/auth/password-tokens"
import type { Db } from "@/lib/db/client"
import { auditLog, sessions, users, verifications } from "@/lib/db/schema"

import type { createVtnAuth } from "./auth-config"
import { INVITE_EXPIRES_IN, inviteEmail } from "./emails"
import { appBaseUrl, getMailer } from "./mailer"
import { setPasswordUrl } from "./paths"
import type { DbTx } from "./publishing-store"
import { isRole, type Role, ROLE_LABELS } from "./roles"
import type { UserStatus } from "./user-status"

// Màn Người dùng (#160): danh sách, mời, đổi vai trò, khoá / mở khoá. Chỉ Quản trị viên gọi tới (Server Action
// kiểm `requirePermission("users.manage")`). Không "server-only" để `pnpm test:db` chạy thẳng trên Postgres.
//
// Quy tắc:
// - Không tự khoá mình, không tự đổi vai trò của mình.
// - Luôn còn ít nhất một Quản trị viên **dùng được** (chưa bị khoá, đã đặt mật khẩu): không khoá / hạ vai trò
//   người cuối cùng. Mọi thay đổi chạy lần lượt (advisory lock) để hai Quản trị viên không cùng lúc hạ nhau.
// - Khoá = ghi `locked_at`, xoá mọi phiên (đăng xuất ngay) và mọi link đặt mật khẩu còn hạn, ghi nhật ký.

type VtnAuth = ReturnType<typeof createVtnAuth>

export const USER_ENTITY = "user"


export type UserRow = {
  id: string
  name: string
  email: string
  role: Role
  status: UserStatus
  createdAt: Date
  lockedAt: Date | null
}

export type Actor = { id: string; name: string }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Viết tên bảng đầy đủ: trong select một bảng, Drizzle bỏ tiền tố bảng khỏi cột nên `${users.id}` trong
// subquery sẽ bị hiểu thành accounts.id.
const hasPassword = sql<boolean>`exists (select 1 from "accounts" where "accounts"."user_id" = "users"."id" and "accounts"."provider_id" = 'credential' and "accounts"."password" is not null)`

function statusOf(row: { lockedAt: Date | null; hasPassword: boolean }): UserStatus {
  if (row.lockedAt) return "locked"
  return row.hasPassword ? "active" : "invited"
}

const userColumns = {
  id: users.id,
  name: users.name,
  email: users.email,
  role: users.role,
  createdAt: users.createdAt,
  lockedAt: users.lockedAt,
  hasPassword,
}

/** Danh sách cho màn Người dùng: Quản trị viên trước, rồi theo tên. */
export async function listUsers(db: Db): Promise<UserRow[]> {
  const rows = await db.select(userColumns).from(users).orderBy(asc(users.role), asc(users.name))
  return rows.map(({ hasPassword: pw, ...row }) => ({ ...row, status: statusOf({ lockedAt: row.lockedAt, hasPassword: pw }) }))
}

export async function getUser(db: Db | DbTx, id: string): Promise<UserRow | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null
  const [row] = await db.select(userColumns).from(users).where(eq(users.id, id))
  if (!row) return null
  const { hasPassword: pw, ...rest } = row
  return { ...rest, status: statusOf({ lockedAt: rest.lockedAt, hasPassword: pw }) }
}

/** Đếm Quản trị viên dùng được (chưa khoá, đã đặt mật khẩu), trừ một người. */
async function otherUsableAdmins(tx: DbTx, exceptId: string): Promise<number> {
  return tx.$count(
    users,
    and(
      eq(users.role, "admin"),
      isNull(users.lockedAt),
      ne(users.id, exceptId),
      hasPassword,
    ),
  )
}

/** Mọi thay đổi người dùng chạy lần lượt — giữ đúng quy tắc "còn ít nhất một Quản trị viên". */
async function lockUsers(tx: DbTx) {
  await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended('admin-users', 0))`)
}

async function audit(tx: DbTx, actor: Actor, action: string, user: { id: string; name: string; email: string }, detail?: unknown) {
  await tx.insert(auditLog).values({
    actorId: actor.id,
    actorName: actor.name,
    action,
    entityType: USER_ENTITY,
    entityId: user.id,
    entityLabel: `${user.name} (${user.email})`,
    detail: detail ?? null,
  })
}

// ── Mời ──────────────────────────────────────────────────────────────────

export type InviteInput = { name: unknown; email: unknown; role: unknown }
export type InviteFieldErrors = Partial<Record<"name" | "email" | "role", string>>

export type InviteResult =
  | { ok: true; userId: string; emailSent: boolean }
  | { ok: false; fieldErrors: InviteFieldErrors }

export type UserDeps = { db: Db; auth: VtnAuth; sendEmail?: (message: ReturnType<typeof inviteEmail>) => Promise<void> }

function validateInvite(input: InviteInput): { value: { name: string; email: string; role: Role } } | { fieldErrors: InviteFieldErrors } {
  const name = typeof input.name === "string" ? input.name.trim() : ""
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : ""
  const fieldErrors: InviteFieldErrors = {}
  if (!name) fieldErrors.name = "Nhập tên hiển thị."
  else if (name.length > 100) fieldErrors.name = "Tên dài quá 100 ký tự."
  if (!email) fieldErrors.email = "Nhập email."
  else if (!EMAIL.test(email) || email.length > 254) fieldErrors.email = "Email không đúng dạng."
  if (!isRole(input.role)) fieldErrors.role = "Chọn vai trò."
  if (Object.keys(fieldErrors).length) return { fieldErrors }
  return { value: { name, email, role: input.role as Role } }
}

async function sendInvite(deps: UserDeps, actor: Actor, user: { id: string; name: string; email: string; role: Role }): Promise<boolean> {
  await revokePasswordTokens(deps.auth, user.id)
  const token = await issuePasswordToken(deps.auth, user.id, INVITE_EXPIRES_IN)
  const message = inviteEmail({
    to: user.email,
    name: user.name,
    inviterName: actor.name,
    roleLabel: ROLE_LABELS[user.role],
    url: setPasswordUrl(appBaseUrl(), token, "invite"),
  })
  try {
    await (deps.sendEmail ?? ((m) => getMailer().send(m)))(message)
    return true
  } catch (error) {
    console.error("[nguoi-dung] Không gửi được email mời", error instanceof Error ? error.message : error)
    return false
  }
}

/**
 * Mời người dùng: tạo tài khoản chưa có mật khẩu + gửi link đặt mật khẩu (7 ngày, dùng một lần). Email đã có
 * tài khoản → lỗi ở ô Email. Gửi thư lỗi → tài khoản vẫn được tạo (`emailSent: false`), gửi lại từ trang
 * người dùng.
 */
export async function inviteUser(deps: UserDeps, actor: Actor, input: InviteInput): Promise<InviteResult> {
  const parsed = validateInvite(input)
  if ("fieldErrors" in parsed) return { ok: false, fieldErrors: parsed.fieldErrors }
  const { name, email, role } = parsed.value

  const created = await deps.db.transaction(async (tx) => {
    await lockUsers(tx)
    const [row] = await tx
      .insert(users)
      .values({ name, email, role, emailVerified: false })
      .onConflictDoNothing({ target: users.email })
      .returning({ id: users.id })
    if (!row) return null
    await audit(tx, actor, "invite", { id: row.id, name, email }, { role })
    return row
  })
  if (!created) return { ok: false, fieldErrors: { email: "Email này đã có tài khoản." } }

  const emailSent = await sendInvite(deps, actor, { id: created.id, name, email, role })
  return { ok: true, userId: created.id, emailSent }
}

// ── Đổi vai trò, khoá, gửi lại lời mời ──────────────────────────────────

export type UserChangeError = "not-found" | "self" | "last-admin" | "invalid" | "not-invited"
export type UserChangeResult = { ok: true } | { ok: false; reason: UserChangeError }

export const USER_CHANGE_ERRORS: Record<UserChangeError, string> = {
  "not-found": "Không tìm thấy người dùng này.",
  self: "Bạn không thể tự đổi vai trò hay tự khoá tài khoản của mình.",
  "last-admin": "Đây là Quản trị viên cuối cùng còn dùng được. Hãy có thêm một Quản trị viên khác trước.",
  invalid: "Vai trò không hợp lệ.",
  "not-invited": "Người dùng này đã đặt mật khẩu hoặc đã bị khoá, không gửi lại lời mời được.",
}

export async function changeRole(db: Db, actor: Actor, userId: string, role: unknown): Promise<UserChangeResult> {
  if (!isRole(role)) return { ok: false, reason: "invalid" }
  if (userId === actor.id) return { ok: false, reason: "self" }
  return db.transaction(async (tx) => {
    await lockUsers(tx)
    const user = await getUser(tx, userId)
    if (!user) return { ok: false, reason: "not-found" } as const
    if (user.role === role) return { ok: true } as const
    if (user.role === "admin" && (await otherUsableAdmins(tx, userId)) === 0) return { ok: false, reason: "last-admin" } as const
    await tx.update(users).set({ role }).where(eq(users.id, userId))
    await audit(tx, actor, "role-change", user, { from: user.role, to: role })
    return { ok: true } as const
  })
}

/**
 * Khoá: ghi `locked_at`, xoá mọi phiên (người đó bị đăng xuất ở request kế tiếp) và mọi link đặt mật khẩu còn
 * hạn. Mở khoá: xoá `locked_at` (người đó đăng nhập lại bằng mật khẩu cũ, hoặc Quên mật khẩu).
 */
export async function setLocked(db: Db, actor: Actor, userId: string, locked: boolean): Promise<UserChangeResult> {
  if (userId === actor.id) return { ok: false, reason: "self" }
  return db.transaction(async (tx) => {
    await lockUsers(tx)
    const user = await getUser(tx, userId)
    if (!user) return { ok: false, reason: "not-found" } as const
    if (Boolean(user.lockedAt) === locked) return { ok: true } as const
    if (locked && user.role === "admin" && (await otherUsableAdmins(tx, userId)) === 0) {
      return { ok: false, reason: "last-admin" } as const
    }
    await tx.update(users).set({ lockedAt: locked ? new Date() : null }).where(eq(users.id, userId))
    if (locked) {
      await tx.delete(sessions).where(eq(sessions.userId, userId))
      // Link mời / đặt lại mật khẩu còn hạn (value = id người dùng).
      await tx.delete(verifications).where(eq(verifications.value, userId))
    }
    await audit(tx, actor, locked ? "lock" : "unlock", user)
    return { ok: true } as const
  })
}

/** Gửi lại lời mời cho người chưa đặt mật khẩu: link cũ hết dùng được, link mới 7 ngày. */
export async function resendInvite(deps: UserDeps, actor: Actor, userId: string): Promise<UserChangeResult & { emailSent?: boolean }> {
  const user = await getUser(deps.db, userId)
  if (!user) return { ok: false, reason: "not-found" }
  if (user.status !== "invited") return { ok: false, reason: "not-invited" }
  await deps.db.transaction((tx) => audit(tx, actor, "invite-resend", user))
  const emailSent = await sendInvite(deps, actor, user)
  return { ok: true, emailSent }
}
