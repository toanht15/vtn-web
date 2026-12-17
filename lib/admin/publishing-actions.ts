"use server"

import { updateTag } from "next/cache"
import { z } from "zod"

import type { DeleteResult, EntityData, PublishResult, RestoreResult, SaveDraftResult } from "@/lib/admin-kit/publishing/types"
import { publish, remove, restore, saveDraft } from "@/lib/admin-kit/publishing/workflow"
import { getContentDb } from "@/lib/db/server"

import { requirePermission } from "./auth"
import { ENTITIES, type EntityType, isEntityType } from "./entities"
import { createPublishingStore } from "./publishing-store"

// Server Action Lưu nháp / Xuất bản / Khôi phục / Xoá cho mọi loại mục trong lib/admin/entities (#161). Mỗi action tự
// kiểm tra phiên và quyền của loại mục (layout không chặn được action — docs/admin.md). Sau khi Xuất bản / Xoá commit: updateTag
// đúng cache tag của site, để request kế tiếp đọc lại DB ngay (không chờ CONTENT_REVALIDATE_SECONDS).

const tokenSchema = z.object({
  draftVersion: z.number().int().positive().nullable(),
  revisionId: z.uuid().nullable(),
})
const targetSchema = z.object({ type: z.string().refine(isEntityType), id: z.uuid(), expected: tokenSchema })

type Target = { type: EntityType; id: string; expected: z.infer<typeof tokenSchema> }

async function prepare(target: Target) {
  const parsed = targetSchema.parse(target)
  const { definition, tags, permission } = ENTITIES[parsed.type as EntityType]
  // Quyền theo loại mục (vd trang Pháp lý: chỉ Quản trị viên — #169).
  const user = await requirePermission(permission)
  return {
    store: createPublishingStore(getContentDb()),
    definition,
    tags,
    input: { id: parsed.id, expected: parsed.expected, actor: { id: user.id, name: user.name } },
  }
}

export async function saveDraftAction(target: Target, data: EntityData): Promise<SaveDraftResult> {
  const { store, definition, input } = await prepare(target)
  return saveDraft(store, definition, { ...input, data })
}

export async function publishAction(target: Target, data: EntityData): Promise<PublishResult<EntityData>> {
  const { store, definition, tags, input } = await prepare(target)
  const result = await publish(store, definition, { ...input, data })
  if (result.ok && result.changedFields.length) tags.forEach((tag) => updateTag(tag))
  return result
}

/** Khôi phục một revision thành nháp (#163). Site không đổi — không cần updateTag. */
export async function restoreAction(target: Target, revisionId: string): Promise<RestoreResult> {
  const { store, definition, input } = await prepare(target)
  return restore(store, definition, { ...input, revisionId: z.uuid().parse(revisionId) })
}

export async function deleteAction(target: Target): Promise<DeleteResult> {
  const { store, definition, tags, input } = await prepare(target)
  const result = await remove(store, definition, input)
  if (result.ok) tags.forEach((tag) => updateTag(tag))
  return result
}
