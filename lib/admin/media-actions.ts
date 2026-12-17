"use server"

import { z } from "zod"

import { DEFAULT_LIMITS, processErrorMessage } from "@/lib/admin-kit/media/limits"
import { getContentDb } from "@/lib/db/server"

import { requirePermission } from "./auth"
import { type DeleteMediaResult, deleteMedia, getMedia, listMedia, type MediaItem, updateMediaAlt, type UploadResult, uploadMedia } from "./media"
import { getMediaStorage } from "./media-storage"

// Server Action của Thư viện ảnh (#162). Mỗi action tự kiểm tra phiên + quyền `content.edit` (layout không chặn được action —
// docs/admin.md). Giới hạn dung lượng còn có `serverActions.bodySizeLimit` trong next.config.ts.

const actorOf = (user: { id: string; name: string }) => ({ id: user.id, name: user.name })

/** Upload một file (field `file` của FormData). Nhiều file: client gọi lần lượt từng file. */
export async function uploadMediaAction(formData: FormData): Promise<UploadResult> {
  const user = await requirePermission("content.edit")
  const file = formData.get("file")
  if (!(file instanceof File)) return { ok: false, message: "Chưa chọn file ảnh." }
  if (file.size > DEFAULT_LIMITS.maxBytes) return { ok: false, message: processErrorMessage("too-large") }
  const data = new Uint8Array(await file.arrayBuffer())
  return uploadMedia({ db: getContentDb(), storage: getMediaStorage(), file: { name: file.name, data }, actor: actorOf(user) })
}

const altSchema = z.object({ id: z.uuid(), alt: z.string().max(300, "Alt tối đa 300 ký tự.") })

export async function updateMediaAltAction(id: string, alt: string): Promise<{ ok: true } | { ok: false; message: string }> {
  const user = await requirePermission("content.edit")
  const parsed = altSchema.safeParse({ id, alt })
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Alt không hợp lệ." }
  const found = await updateMediaAlt(getContentDb(), parsed.data.id, parsed.data.alt, actorOf(user))
  return found ? { ok: true } : { ok: false, message: "Ảnh này đã bị xoá." }
}

export async function deleteMediaAction(id: string): Promise<DeleteMediaResult> {
  const user = await requirePermission("content.edit")
  return deleteMedia({ db: getContentDb(), storage: getMediaStorage(), id: z.uuid().parse(id), actor: actorOf(user) })
}

/** Cho hộp "Chọn từ Thư viện ảnh": tìm theo tên/alt, phân trang. */
export async function searchMediaAction(query: string, page = 1): Promise<{ items: MediaItem[]; total: number }> {
  await requirePermission("content.edit")
  return listMedia(getContentDb(), { query: z.string().max(200).parse(query), page: z.number().int().min(1).parse(page) })
}

/** Ảnh đang chọn trong một form (hiện ảnh xem trước). Không có → null (ảnh đã bị xoá). */
export async function getMediaAction(id: string): Promise<MediaItem | null> {
  await requirePermission("content.edit")
  const parsed = z.uuid().safeParse(id)
  return parsed.success ? getMedia(getContentDb(), parsed.data) : null
}
