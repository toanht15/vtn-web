import { and, count, desc, eq, ilike, inArray, or, type SQL, sql } from "drizzle-orm"

import { type MediaLimits, processErrorMessage, processImage } from "@/lib/admin-kit/media/process"
import type { MediaStorage } from "@/lib/admin-kit/media/storage"
import type { Actor, Usage } from "@/lib/admin-kit/publishing/types"
import { auditLog, media, mediaUsages, type MediaVariantRow, users } from "@/lib/db/schema"
import { type MediaImage, mediaUrl, mediaVariant } from "@/lib/media"

import { ENTITIES, isEntityType } from "./entities"
import { headbannerImageFieldLabel } from "./entities/headbanner"
import { journalPhotoFieldLabel } from "./entities/journal"
import type { MediaFilterSlug } from "./media-filters"
import { ADMIN_SECTIONS, editPath } from "./paths"
import type { DbOrTx } from "./publishing-store"

// Thư viện ảnh của VTN (#162): bảng `media` + `media_usages` (migration 0007), upload qua pipeline sharp
// (lib/admin-kit/media/process) và lớp lưu trữ chung (lib/admin-kit/media/storage). Không "server-only" để
// `pnpm test:db` import được; chỉ gọi từ Server Action / server component.

/** Một ảnh trong Thư viện ảnh (màn danh sách, hộp chọn ảnh). */
export type MediaItem = Omit<MediaImage, "variants"> & {
  variants: MediaVariantRow[]
  id: string
  filename: string
  alt: string
  sourceFormat: string
  sourceBytes: number
  createdAt: Date
  uploadedByName: string | null
  /** Số nơi đang dùng. */
  usageCount: number
}

export const MEDIA_PAGE_SIZE = 48

/** `entity_type` của ảnh trong audit_log (Nhật ký hoạt động). */
export const MEDIA_TYPE = "media"

const audit = (db: DbOrTx, actor: Actor, action: string, id: string, label: string, detail?: Record<string, unknown>) =>
  db.insert(auditLog).values({
    actorId: actor.id,
    actorName: actor.name,
    action,
    entityType: MEDIA_TYPE,
    entityId: id,
    entityLabel: label,
    detail: detail ?? null,
  })

const itemColumns = {
  row: media,
  uploadedByName: users.name,
  usageCount: sql<number>`(select count(*)::int from ${mediaUsages} where ${mediaUsages.mediaId} = ${media.id})`,
}

type ItemRow = { row: typeof media.$inferSelect; uploadedByName: string | null; usageCount: number }

const toItem = ({ row, uploadedByName, usageCount }: ItemRow): MediaItem => ({
  id: row.id,
  filename: row.filename,
  alt: row.alt,
  width: row.width,
  height: row.height,
  sourceFormat: row.sourceFormat,
  sourceBytes: row.sourceBytes,
  variants: row.variants,
  createdAt: row.createdAt,
  uploadedByName,
  usageCount,
})

/** `%`, `_`, `\` trong ô tìm là chữ thường, không phải ký tự đại diện của LIKE. */
const likePattern = (query: string) => `%${query.replace(/[\\%_]/g, (c) => `\\${c}`)}%`

const matchesQuery = (query: string): SQL | undefined => {
  const q = query.trim()
  return q ? or(ilike(media.filename, likePattern(q)), ilike(media.alt, likePattern(q))) : undefined
}

// Viết tên bảng đầy đủ: trong select một bảng, Drizzle bỏ tiền tố bảng khỏi cột nên `${media.id}` trong subquery sẽ bị
// hiểu nhầm sang bảng bên trong (như `hasPassword` ở users.ts).
const FILTER_SQL: Record<MediaFilterSlug, SQL> = {
  "tat-ca": sql`true`,
  "thieu-mo-ta": sql`"media"."alt" = ''`,
  "chua-dung": sql`not exists (select 1 from "media_usages" where "media_usages"."media_id" = "media"."id")`,
}

/** Số ảnh của từng tab lọc, đã áp ô tìm. */
export async function countMedia(db: DbOrTx, query = ""): Promise<Record<MediaFilterSlug, number>> {
  const inFilter = (slug: MediaFilterSlug) => sql<number>`(count(*) filter (where ${FILTER_SQL[slug]}))::int`
  const [counts] = await db
    .select({ "tat-ca": inFilter("tat-ca"), "thieu-mo-ta": inFilter("thieu-mo-ta"), "chua-dung": inFilter("chua-dung") })
    .from(media)
    .where(matchesQuery(query))
  return counts
}

/** Tìm theo tên file hoặc alt mặc định, lọc theo tab; mới upload lên trước; phân trang ở server. */
export async function listMedia(
  db: DbOrTx,
  { query = "", page = 1, filter = "tat-ca" }: { query?: string; page?: number; filter?: MediaFilterSlug } = {},
) {
  const where = and(matchesQuery(query), FILTER_SQL[filter])
  const [{ total }] = await db.select({ total: count() }).from(media).where(where)
  const rows = await db
    .select(itemColumns)
    .from(media)
    .leftJoin(users, eq(users.id, media.uploadedBy))
    .where(where)
    .orderBy(desc(media.createdAt), desc(media.id))
    .limit(MEDIA_PAGE_SIZE)
    .offset((Math.max(1, page) - 1) * MEDIA_PAGE_SIZE)
  return { items: rows.map(toItem), total }
}

export async function getMedia(db: DbOrTx, id: string): Promise<MediaItem | null> {
  const [row] = await db.select(itemColumns).from(media).leftJoin(users, eq(users.id, media.uploadedBy)).where(eq(media.id, id))
  return row ? toItem(row) : null
}

/** URL ảnh nhỏ theo id, cho cột ảnh của màn danh sách và ô "Khách đang thấy". Id không còn → không có trong Map. */
export async function mediaThumbs(db: DbOrTx, ids: readonly string[], minWidth = 320): Promise<Map<string, string>> {
  if (!ids.length) return new Map()
  const rows = await db
    .select({ id: media.id, width: media.width, height: media.height, variants: media.variants })
    .from(media)
    .where(inArray(media.id, [...new Set(ids)]))
  return new Map(
    rows.flatMap((row) => {
      const variant = mediaVariant(row, minWidth)
      return variant ? [[row.id, mediaUrl(variant.key)] as const] : []
    }),
  )
}

export type UploadResult = { ok: true; item: MediaItem } | { ok: false; message: string }

/**
 * Upload một ảnh: sharp sinh các biến thể → ghi lên lớp lưu trữ → thêm dòng `media`. Ghi DB lỗi thì xoá các
 * file vừa ghi, để không còn file mồ côi. Alt mặc định lấy tên file (bỏ phần mở rộng) cho dễ tìm.
 */
export async function uploadMedia({
  db,
  storage,
  file,
  actor,
  limits,
}: {
  db: DbOrTx
  storage: MediaStorage
  file: { name: string; data: Uint8Array }
  actor: Actor
  limits?: MediaLimits
}): Promise<UploadResult> {
  const result = await processImage(file.data, limits)
  if (!result.ok) return { ok: false, message: processErrorMessage(result.reason, limits) }

  const id = crypto.randomUUID()
  const variants: MediaVariantRow[] = []
  try {
    for (const variant of result.image.variants) {
      const key = `${id}/${variant.width}w.${variant.format}`
      await storage.put(key, variant.data, `image/${variant.format}`)
      variants.push({ key, width: variant.width, height: variant.height, format: variant.format, bytes: variant.data.byteLength })
    }
    const filename = file.name.slice(0, 255) || "anh"
    await db.transaction(async (tx) => {
      await tx.insert(media).values({
      id,
      key: id,
      filename,
      sourceFormat: result.image.sourceFormat,
      sourceBytes: file.data.byteLength,
      width: result.image.width,
      height: result.image.height,
      variants,
      alt: "",
      uploadedBy: actor.id,
      })
      await audit(tx, actor, "upload", id, filename, { width: result.image.width, height: result.image.height })
    })
  } catch (error) {
    await storage.deletePrefix(id).catch(() => {})
    throw error
  }
  const item = await getMedia(db, id)
  if (!item) throw new Error("Không đọc lại được ảnh vừa upload")
  return { ok: true, item }
}

export async function updateMediaAlt(db: DbOrTx, id: string, alt: string, actor: Actor): Promise<boolean> {
  return db.transaction(async (tx) => {
    const [row] = await tx.update(media).set({ alt: alt.trim() }).where(eq(media.id, id)).returning({ filename: media.filename })
    if (!row) return false
    await audit(tx, actor, "update-alt", id, row.filename, { alt: alt.trim() })
    return true
  })
}

// ── Nơi đang dùng ảnh ────────────────────────────────────────────────────

// setMediaUsages / clearMediaUsages / MEDIA_USAGE_FK ở ./media-usages (loại mục import được mà không vòng
// qua sổ đăng ký loại mục mà file này import).
export { clearMediaUsages, MEDIA_USAGE_FK, setMediaUsages } from "./media-usages"

/**
 * Cách hiển thị nơi dùng của từng loại mục: tên loại, khu admin (link tới trang sửa), nhãn trường ảnh.
 * Loại mục có trường ảnh (#164 Khoá học, #166 Banner…) thêm một dòng ở đây.
 */
export const MEDIA_USAGE_TYPES: Record<
  string,
  { typeLabel: string; section?: string; fields?: Record<string, string>; fieldLabel?: (field: string) => string }
> = {
  course: { typeLabel: "Khoá học", section: ADMIN_SECTIONS.courses, fields: { image: "Ảnh khoá học" } },
  "blog-post": { typeLabel: "Bài viết", section: ADMIN_SECTIONS.blogPosts, fields: { image: "Ảnh bài viết" } },
  category: { typeLabel: "Danh mục", section: ADMIN_SECTIONS.categories },
  university: { typeLabel: "Trường", section: ADMIN_SECTIONS.universities },
  // Tên mục đã gồm loại ("Headbanner · Trang chủ") — typeLabel để trống.
  headbanner: { typeLabel: "", section: ADMIN_SECTIONS.banners, fieldLabel: headbannerImageFieldLabel },
  // Bộ ảnh Nhật ký lớp học (#167): trường `photos.<i>` → "Ảnh 3 của bộ ảnh".
  journal: { typeLabel: "Nhật ký lớp học", section: ADMIN_SECTIONS.journal, fieldLabel: journalPhotoFieldLabel },
  "career-banner": { typeLabel: "", section: ADMIN_SECTIONS.banners, fields: { image: "Ảnh máy tính", mobileImage: "Ảnh điện thoại" } },
}

/** Những nơi đang dùng ảnh, mỗi trường một dòng: "Danh mục “Tên” · Ảnh", link tới trang sửa. */
export async function mediaUsageList(db: DbOrTx, mediaId: string): Promise<Usage[]> {
  const rows = await db
    .select()
    .from(mediaUsages)
    .where(eq(mediaUsages.mediaId, mediaId))
    .orderBy(mediaUsages.entityType, mediaUsages.entityId, mediaUsages.field)
  return Promise.all(
    rows.map(async (row) => {
      const type = MEDIA_USAGE_TYPES[row.entityType]
      const data = isEntityType(row.entityType) ? await ENTITIES[row.entityType].definition.readPublished(db, row.entityId) : null
      const name = data && isEntityType(row.entityType) ? ENTITIES[row.entityType].definition.label(data) : row.entityId
      const field = type?.fieldLabel?.(row.field) ?? type?.fields?.[row.field] ?? row.field
      const typeLabel = type?.typeLabel ?? row.entityType
      return {
        label: `${typeLabel ? `${typeLabel} “${name}”` : name} · ${field}`,
        href: type?.section ? editPath(type.section, row.entityId) : undefined,
      }
    }),
  )
}

export type DeleteMediaResult = { ok: true } | { ok: false; reason: "in-use"; usages: Usage[] } | { ok: false; reason: "not-found" }

const isForeignKeyViolation = (error: unknown) =>
  typeof error === "object" && error !== null && "code" in error && (error as { code: unknown }).code === "23503"

/**
 * Xoá ảnh: đang được dùng → từ chối kèm danh sách nơi dùng (docs/admin-ui.md §6). Khoá ngoại RESTRICT của
 * `media_usages` chặn cả trường hợp một mục vừa Xuất bản với ảnh này giữa lúc kiểm tra và lúc xoá. File chỉ
 * bị xoá sau khi DB đã commit.
 */
export async function deleteMedia({
  db,
  storage,
  id,
  actor,
}: {
  db: DbOrTx
  storage: MediaStorage
  id: string
  actor: Actor
}): Promise<DeleteMediaResult> {
  let key: string
  try {
    const outcome = await db.transaction(async (tx) => {
      const [row] = await tx.select({ key: media.key, filename: media.filename }).from(media).where(eq(media.id, id)).for("update")
      if (!row) return { ok: false as const, reason: "not-found" as const }
      const usages = await mediaUsageList(tx, id)
      if (usages.length) return { ok: false as const, reason: "in-use" as const, usages }
      await tx.delete(media).where(eq(media.id, id))
      await audit(tx, actor, "delete", id, row.filename)
      return { ok: true as const, key: row.key }
    })
    if (!outcome.ok) return outcome
    key = outcome.key
  } catch (error) {
    if (isForeignKeyViolation(error)) return { ok: false, reason: "in-use", usages: await mediaUsageList(db, id) }
    throw error
  }
  // DB đã xoá: lỗi xoá file chỉ để lại file mồ côi (không ai trỏ tới), không làm hỏng gì.
  await storage.deletePrefix(key).catch((error) => console.error("[media] xoá file của ảnh", key, "lỗi:", error))
  return { ok: true }
}
