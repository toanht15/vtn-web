"use server"

import { revalidatePath } from "next/cache"

import { getContentDb } from "@/lib/db/server"

import { getAuth, requirePermission } from "./auth"
import { ADMIN_SECTIONS } from "./paths"
import {
  changeRole,
  type InviteFieldErrors,
  inviteUser,
  resendInvite,
  setLocked,
  USER_CHANGE_ERRORS,
  type UserChangeResult,
} from "./users"

// Server Action của màn Người dùng (#160). Mỗi action tự kiểm quyền — layout không chặn được action.

export type InviteState =
  | { status: "idle" }
  | { status: "error"; fieldErrors: InviteFieldErrors; values: { name: string; email: string; role: string } }
  | { status: "done"; userId: string; emailSent: boolean }

const text = (value: FormDataEntryValue | null) => (typeof value === "string" ? value : "")

export async function inviteUserAction(_prev: InviteState, formData: FormData): Promise<InviteState> {
  const actor = await requirePermission("users.manage")
  const values = { name: text(formData.get("name")), email: text(formData.get("email")), role: text(formData.get("role")) }
  const result = await inviteUser({ db: getContentDb(), auth: getAuth() }, actor, values)
  if (!result.ok) return { status: "error", fieldErrors: result.fieldErrors, values }
  revalidatePath(ADMIN_SECTIONS.users)
  return { status: "done", userId: result.userId, emailSent: result.emailSent }
}

export type UserActionResult = { ok: true; emailSent?: boolean } | { ok: false; error: string }

function toActionResult(result: UserChangeResult & { emailSent?: boolean }): UserActionResult {
  if (!result.ok) return { ok: false, error: USER_CHANGE_ERRORS[result.reason] }
  revalidatePath(ADMIN_SECTIONS.users, "layout")
  return { ok: true, emailSent: result.emailSent }
}

export async function changeRoleAction(userId: string, role: string): Promise<UserActionResult> {
  const actor = await requirePermission("users.manage")
  return toActionResult(await changeRole(getContentDb(), actor, userId, role))
}

export async function setLockedAction(userId: string, locked: boolean): Promise<UserActionResult> {
  const actor = await requirePermission("users.manage")
  return toActionResult(await setLocked(getContentDb(), actor, userId, locked))
}

export async function resendInviteAction(userId: string): Promise<UserActionResult> {
  const actor = await requirePermission("users.manage")
  return toActionResult(await resendInvite({ db: getContentDb(), auth: getAuth() }, actor, userId))
}
