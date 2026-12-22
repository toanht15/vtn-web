"use server"

import { updateTag } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"

import type { DeleteResult, EditBase, EntityData, PublishResult, RestoreResult, SaveDraftResult, SignedOut } from "@/lib/admin-kit/publishing/types"
import { MAX_UNCONFIRMED } from "@/lib/admin-kit/publishing/types"
import { publish, remove, restore, saveDraft } from "@/lib/admin-kit/publishing/workflow"
import { getContentDb } from "@/lib/db/server"

import { activityType } from "./activity-types"
import { hasAdminSession, requirePermission } from "./auth"
import { ENTITIES, type EntityType, isEntityType } from "./entities"
import { ADMIN_HOME } from "./paths"
import { createPublishingStore } from "./publishing-store"

// Server Action Lưu nháp / Xuất bản / Khôi phục / Xoá cho mọi loại mục trong lib/admin/entities (#161). Mỗi action tự
// kiểm tra phiên và quyền của loại mục (layout không chặn được action — docs/admin.md). Sau khi Xuất bản / Xoá commit: updateTag
// đúng cache tag của site, để request kế tiếp đọc lại DB ngay (không chờ CONTENT_REVALIDATE_SECONDS).
//
// Hết phiên thì trả `signed-out` thay vì chuyển sang trang đăng nhập (#248): chuyển trang là mất nội dung đang sửa. Thiếu
// quyền vẫn do requirePermission() chặn như mọi màn khác.

const SIGNED_OUT: SignedOut = { ok: false, reason: "signed-out" }

const tokenSchema = z.object({
  draftVersion: z.number().int().positive().nullable(),
  revisionId: z.uuid().nullable(),
})
const targetSchema = z.object({
  type: z.string().refine(isEntityType),
  id: z.uuid(),
  expected: tokenSchema,
  exists: z.boolean().optional(),
  unconfirmed: z.array(z.record(z.string(), z.unknown())).max(MAX_UNCONFIRMED).optional(),
})

type Target = EditBase & { type: EntityType; id: string }

/** Kiểm phiên + quyền rồi trả thứ mọi action cần; null = phiên đã hết. */
async function prepare(target: Target) {
  const parsed = targetSchema.parse(target)
  if (!(await hasAdminSession())) return null
  const { type, id, ...base } = parsed
  const { definition, tags, permission } = ENTITIES[type as EntityType]
  // Quyền theo loại mục (vd trang Pháp lý: chỉ Quản trị viên — #169).
  const user = await requirePermission(permission)
  return {
    store: createPublishingStore(getContentDb()),
    definition,
    tags,
    input: { id, ...base, actor: { id: user.id, name: user.name } },
  }
}

export async function saveDraftAction(target: Target, data: EntityData): Promise<SaveDraftResult | SignedOut> {
  const ready = await prepare(target)
  if (!ready) return SIGNED_OUT
  const { store, definition, input } = ready
  return saveDraft(store, definition, { ...input, data })
}

export async function publishAction(target: Target, data: EntityData): Promise<PublishResult<EntityData> | SignedOut> {
  const ready = await prepare(target)
  if (!ready) return SIGNED_OUT
  const { store, definition, tags, input } = ready
  const result = await publish(store, definition, { ...input, data })
  if (result.ok && result.changedFields.length) tags.forEach((tag) => updateTag(tag))
  return result
}

/** Khôi phục một revision thành nháp (#163). Site không đổi — không cần updateTag. */
export async function restoreAction(target: Target, revisionId: string): Promise<RestoreResult | SignedOut> {
  const ready = await prepare(target)
  if (!ready) return SIGNED_OUT
  const { store, definition, input } = ready
  return restore(store, definition, { ...input, revisionId: z.uuid().parse(revisionId) })
}

/**
 * Xoá xong thì chuyển về danh sách NGAY TRONG phản hồi này, không trả `{ ok: true }` cho client tự chuyển: updateTag làm
 * Next vẽ lại trang đang mở, mà mục vừa mất nên trang đó là 404 — người dùng thấy nháy 404. Client nhận biết đã xoá
 * bằng `actionRedirectPath` (lib/admin-kit/action-redirect.ts).
 */
export async function deleteAction(target: Target): Promise<Exclude<DeleteResult, { ok: true }> | SignedOut> {
  const ready = await prepare(target)
  if (!ready) return SIGNED_OUT
  const { store, definition, tags, input } = ready
  const result = await remove(store, definition, input)
  if (!result.ok) return result
  tags.forEach((tag) => updateTag(tag))
  redirect(activityType(target.type).section ?? ADMIN_HOME)
}
