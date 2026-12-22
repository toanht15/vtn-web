"use client"

import { useCallback, useMemo, useRef, useState } from "react"
import { toast } from "sonner"
import type { z } from "zod"

import { changedFields, sameData, validate } from "./data"
import { PUBLISHING_MESSAGES as M } from "./messages"
import { contentStatus, type ContentStatus } from "./status"
import {
  type Conflict,
  type Deleted,
  type EditBase,
  type EntityData,
  type FieldErrors,
  MAX_UNCONFIRMED,
  type PublishResult,
  type RestoreResult,
  type SaveDraftResult,
  type SignedOut,
  type VersionToken,
} from "./types"

// Trạng thái form Nháp / Xuất bản ở trình duyệt (docs/admin-ui.md §5): giá trị đang sửa, bản đã lưu, bản
// trên site, mốc phiên bản, lỗi theo trường. Lưu tay, không tự lưu. Gọi Server Action qua `actions`.

/** Dòng trạng thái ở thanh hành động: đúng một trong 4 câu (null = mục mới chưa nhập gì). */
export type FormStatus =
  | { kind: "unsaved" }
  | { kind: "draft"; savedAt: Date }
  | { kind: "published" }
  | { kind: "synced" }
  | null

export type DraftFormInit<T extends EntityData> = {
  published: T | null
  draft: { data: EntityData; savedAt: Date } | null
  token: VersionToken
}

export type DraftFormActions<T extends EntityData> = {
  save(data: T, base: EditBase): Promise<SaveDraftResult | SignedOut>
  publish(data: T, base: EditBase): Promise<PublishResult<EntityData> | SignedOut>
  restore(revisionId: string, base: EditBase): Promise<RestoreResult | SignedOut>
  /** Action không có phản hồi dùng được: do phiên đăng nhập đã mất (true) hay do mạng / server (false)? */
  isSignedOut(): Promise<boolean>
}

const isSignedOutResult = (result: { ok: boolean }): result is SignedOut => (result as SignedOut).reason === "signed-out"

export function useDraftForm<T extends EntityData>({
  init,
  empty,
  publishSchema,
  actions,
}: {
  init: DraftFormInit<T>
  /** Giá trị của mục mới; cũng lấp trường thiếu của nháp cũ. */
  empty: T
  publishSchema: z.ZodType<T>
  actions: DraftFormActions<T>
}) {
  const start = useMemo<T>(
    () => (init.draft ? { ...empty, ...(init.draft.data as Partial<T>) } : (init.published ?? empty)),
    // Chỉ lấy lúc dựng form; props đổi sau đó không ghi đè thứ đang sửa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  const [values, setValues] = useState<T>(start)
  const [saved, setSaved] = useState<T>(start)
  const [published, setPublished] = useState<T | null>(init.published)
  const [savedAt, setSavedAt] = useState<Date | null>(init.draft?.savedAt ?? null)
  const [token, setToken] = useState<VersionToken>(init.token)
  const [justPublished, setJustPublished] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [pending, setPending] = useState<"save" | "publish" | "restore" | null>(null)
  const [conflict, setConflict] = useState<Conflict | null>(null)
  const [deleted, setDeleted] = useState(false)
  const [signedOut, setSignedOut] = useState(false)
  // Nội dung những lần Lưu / Xuất bản không nhận được phản hồi: có thể server đã ghi (EditBase.unconfirmed, #250).
  const unconfirmed = useRef<T[]>([])

  const hasDraft = token.draftVersion !== null
  const dirty = !sameData(values, saved)
  const isNew = published === null && !hasDraft

  const status: FormStatus = dirty
    ? { kind: "unsaved" }
    : hasDraft && savedAt
      ? { kind: "draft", savedAt }
      : justPublished
        ? { kind: "published" }
        : published
          ? { kind: "synced" }
          : null

  const setValue = useCallback(<K extends keyof T>(name: K, value: T[K]) => {
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => {
      if (!((name as string) in current) && !("" in current)) return current
      const rest = { ...current }
      delete rest[name as string]
      delete rest[""]
      return rest
    })
  }, [])

  /** Bản mà form đang sửa trên đó, gửi kèm mọi action. */
  const base = (): EditBase => ({
    expected: token,
    exists: published !== null || hasDraft,
    ...(unconfirmed.current.length ? { unconfirmed: unconfirmed.current } : {}),
  })

  /** Bị từ chối vì bản trong DB đã khác: người khác vừa lưu, hoặc mục đã bị xoá. */
  function refuse(result: Conflict | Deleted) {
    if (result.reason === "deleted") setDeleted(true)
    else setConflict(result)
  }

  /** Gọi action. Hết phiên → hộp mời đăng nhập lại; lỗi mạng / server → lỗi chung đầu form. Cả hai trả null. */
  async function call<R extends { ok: boolean }>(
    kind: "save" | "publish" | "restore",
    fn: () => Promise<R | SignedOut>,
    /** Nội dung gửi đi (Lưu, Xuất bản): nhớ lại nếu không có phản hồi. */
    sent?: T,
  ): Promise<Exclude<R, SignedOut> | null> {
    setPending(kind)
    try {
      const result = await fn()
      if (!isSignedOutResult(result)) {
        // Mốc mới từ server đã gồm mọi lần ghi trước.
        if (result.ok) unconfirmed.current = []
        return result as Exclude<R, SignedOut>
      }
      setSignedOut(true)
      return null
    } catch {
      if (sent) unconfirmed.current = [...unconfirmed.current, sent].slice(-MAX_UNCONFIRMED)
      if (await actions.isSignedOut()) setSignedOut(true)
      else setErrors({ "": M.errors.network })
      return null
    } finally {
      setPending(null)
    }
  }

  /** Lưu nháp. `ok: false` kèm `errors` khi validate nhẹ không qua (để chuyển tới tab có lỗi). */
  async function save(): Promise<{ ok: true } | { ok: false; errors?: FieldErrors }> {
    const snapshot = values
    const result = await call("save", () => actions.save(snapshot, base()), snapshot)
    if (!result) return { ok: false }
    if (!result.ok) {
      if (result.reason === "conflict" || result.reason === "deleted") {
        refuse(result)
        return { ok: false }
      }
      setErrors(result.errors)
      return { ok: false, errors: result.errors }
    }
    setSaved(snapshot)
    if (result.published) setPublished(result.published as T)
    setToken(result.token)
    setSavedAt(result.draft?.savedAt ?? null)
    setJustPublished(false)
    setErrors({})
    toast.success(result.draft ? M.toast.saved : M.toast.savedSynced)
    return { ok: true }
  }

  /**
   * Bước 1 của Xuất bản: validate đầy đủ ngay trên trình duyệt (cùng schema với server). Lỗi → hiện dưới
   * từng ô, không mở hộp xác nhận. Đúng → danh sách trường đổi so với bản trên site.
   */
  function preparePublish(): { ok: true; changed: (keyof T & string)[]; created: boolean } | { ok: false; errors: FieldErrors } {
    const checked = validate(publishSchema, values)
    if (!checked.ok) {
      setErrors(checked.errors)
      return { ok: false, errors: checked.errors }
    }
    return { ok: true, changed: changedFields(published, checked.data) as (keyof T & string)[], created: published === null }
  }

  /** Bước 2: Xuất bản (server validate lại, ghi trong một transaction). */
  async function confirmPublish(): Promise<{ ok: true } | { ok: false; errors?: FieldErrors }> {
    const result = await call("publish", () => actions.publish(values, base()), values)
    if (!result) return { ok: false }
    if (!result.ok) {
      if (result.reason === "conflict" || result.reason === "deleted") {
        refuse(result)
        return { ok: false }
      }
      setErrors(result.errors)
      return { ok: false, errors: result.errors }
    }
    const data = result.data as T
    setValues(data)
    setSaved(data)
    setPublished(data)
    setToken(result.token)
    setSavedAt(null)
    setJustPublished(true)
    setErrors({})
    toast.success(M.toast.published)
    return { ok: true }
  }

  /**
   * Khôi phục một revision (tab Lịch sử, #163): server lưu nó thành nháp; form nhận giá trị đó làm bản đã
   * lưu. Thay đổi chưa lưu trên form bị bỏ (hộp xác nhận đã báo). Site không đổi.
   */
  async function restoreRevision(revisionId: string): Promise<{ ok: true } | { ok: false; errors?: FieldErrors }> {
    const result = await call("restore", () => actions.restore(revisionId, base()))
    if (!result) return { ok: false }
    if (!result.ok) {
      if (result.reason === "conflict" || result.reason === "deleted") refuse(result)
      else if (result.reason === "not-found") setErrors({ "": M.history.notFound })
      else setErrors(result.errors)
      return { ok: false }
    }
    const data = { ...empty, ...(result.data as Partial<T>) }
    setValues(data)
    setSaved(data)
    if (result.published) setPublished(result.published as T)
    setToken(result.token)
    setSavedAt(result.draft?.savedAt ?? null)
    setJustPublished(false)
    setErrors({})
    toast.success(result.draft ? M.toast.restored : M.toast.restoredSynced)
    return { ok: true }
  }

  const badge: ContentStatus = contentStatus({ published: published !== null, hasDraft })

  return {
    values,
    setValue,
    errors,
    setErrors,
    status,
    badge,
    dirty,
    isNew,
    pending,
    conflict,
    dismissConflict: () => setConflict(null),
    deleted,
    dismissDeleted: () => setDeleted(false),
    refuse,
    base,
    signedOut,
    dismissSignedOut: () => setSignedOut(false),
    showSignedOut: () => setSignedOut(true),
    token,
    published,
    canSave: dirty && pending === null,
    canPublish: (dirty || hasDraft || published === null) && pending === null,
    save,
    preparePublish,
    confirmPublish,
    restoreRevision,
  }
}

export type DraftForm<T extends EntityData> = ReturnType<typeof useDraftForm<T>>
