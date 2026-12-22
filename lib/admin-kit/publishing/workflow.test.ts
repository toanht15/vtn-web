import { describe, expect, it } from "vitest"
import { z } from "zod"

import { changedFields, sameData, zodFieldErrors } from "./data"
import type { AuditEntry, EntityDefinition, PublishingStore, PublishingTx, StoredDraft } from "./types"
import { publish, remove, restore, saveDraft } from "./workflow"

// Luồng Nháp / Xuất bản trên một store trong bộ nhớ có transaction thật (lỗi → trả lại trạng thái cũ).
// Bản Postgres của cùng luồng: lib/admin/publishing.db.test.ts.

type Thing = { slug: string; name: string }
type State = {
  published: Map<string, Thing>
  drafts: Map<string, StoredDraft>
  revisions: { id: string; entityId: string; data: unknown; changedFields: string[]; publishedAt: Date; by: string; byId: string }[]
  audit: AuditEntry[]
}

function memoryStore() {
  let state: State = { published: new Map(), drafts: new Map(), revisions: [], audit: [] }
  let clock = Date.UTC(2026, 11, 17, 3, 0)
  const now = () => new Date((clock += 60_000))
  const store: PublishingStore<State> = {
    async transaction(fn) {
      const snapshot = structuredClone(state)
      const tx: PublishingTx = {
        getDraft: async (_t, id) => state.drafts.get(id) ?? null,
        putDraft: async (_t, id, data, version, actor) => {
          const updatedAt = now()
          state.drafts.set(id, { data, version, updatedAt, updatedById: actor.id, updatedByName: actor.name })
          return { updatedAt }
        },
        deleteDraft: async (_t, id) => void state.drafts.delete(id),
        latestRevision: async (_t, id) => {
          const last = state.revisions.filter((r) => r.entityId === id).at(-1)
          return last ? { id: last.id, data: last.data, publishedAt: last.publishedAt, publishedById: last.byId, publishedByName: last.by } : null
        },
        addRevision: async (_t, id, data, changed, actor) => {
          const row = { id: `rev-${state.revisions.length + 1}`, entityId: id, data, changedFields: changed, publishedAt: now(), by: actor.name, byId: actor.id }
          state.revisions.push(row)
          return { id: row.id, publishedAt: row.publishedAt }
        },
        getRevision: async (_t, id, revisionId) => {
          const row = state.revisions.find((r) => r.entityId === id && r.id === revisionId)
          return row ? { data: row.data, publishedAt: row.publishedAt } : null
        },
        audit: async (entry) => void state.audit.push(entry),
      }
      try {
        return await fn(tx, state)
      } catch (error) {
        state = snapshot
        throw error
      }
    },
  }
  return { store, get state() { return state } }
}

const schema = z.object({
  slug: z.string().trim().min(1, "Nhập đường dẫn."),
  name: z.string().trim().min(1, "Nhập tên."),
})

class DuplicateSlug extends Error {
  code = "23505"
}

const thing: EntityDefinition<Thing, State> = {
  type: "thing",
  draftSchema: z.object({ slug: z.string().max(50), name: z.string().max(50) }),
  publishSchema: schema,
  label: (d) => String(d.name ?? ""),
  readPublished: async (db, id) => db.published.get(id) ?? null,
  writePublished: async (db, id, data) => {
    if ([...db.published].some(([other, t]) => other !== id && t.slug === data.slug)) throw new DuplicateSlug()
    db.published.set(id, data)
  },
  checkPublish: (data, before) => (before && before.slug !== data.slug ? { slug: "Không đổi được đường dẫn." } : null),
  dbErrorToFields: (e) => (e instanceof DuplicateSlug ? { slug: "Đường dẫn đã có mục khác dùng." } : null),
  usages: async (_db, id) => (id === "dang-dung" ? [{ label: "Khoá A", href: "/khoa-hoc/a" }] : []),
  deletePublished: async (db, id) => void db.published.delete(id),
}

const actor = { id: "u1", name: "Minh" }
const fresh = { draftVersion: null, revisionId: null }

describe("Lưu nháp", () => {
  it("cho phép thiếu trường, tăng version; site (bản typed) không đổi", async () => {
    const m = memoryStore()
    const first = await saveDraft(m.store, thing, { id: "a", data: { slug: "", name: "Nháp" }, expected: fresh, actor })
    expect(first).toMatchObject({ ok: true, draft: { version: 1 }, token: { draftVersion: 1, revisionId: null } })
    const second = await saveDraft(m.store, thing, { id: "a", data: { slug: "a", name: "Nháp 2" }, expected: { draftVersion: 1, revisionId: null }, actor })
    expect(second).toMatchObject({ ok: true, draft: { version: 2 } })
    expect(m.state.published.size).toBe(0)
    expect(m.state.audit).toEqual([])
  })

  it("validate nhẹ vẫn chặn sai kiểu / quá dài", async () => {
    const m = memoryStore()
    const result = await saveDraft(m.store, thing, { id: "a", data: { slug: "x".repeat(51), name: 1 }, expected: fresh, actor })
    expect(result).toMatchObject({ ok: false, reason: "invalid" })
    if (!result.ok && result.reason === "invalid") expect(Object.keys(result.errors).sort()).toEqual(["name", "slug"])
    expect(m.state.drafts.size).toBe(0)
  })

  it("lưu đè bản cũ hơn → từ chối, nói ai lưu lúc nào", async () => {
    const m = memoryStore()
    await saveDraft(m.store, thing, { id: "a", data: { slug: "a", name: "Của Minh" }, expected: fresh, actor })
    const late = await saveDraft(m.store, thing, { id: "a", data: { slug: "a", name: "Của Lan" }, expected: fresh, actor: { id: "u2", name: "Lan" } })
    expect(late).toMatchObject({ ok: false, reason: "conflict", by: "Minh" })
    expect(m.state.drafts.get("a")?.data).toEqual({ slug: "a", name: "Của Minh" })
  })

  it("nháp trùng khớp bản trên site → xoá nháp", async () => {
    const m = memoryStore()
    const pub = await publish(m.store, thing, { id: "a", data: { slug: "a", name: "A" }, expected: fresh, actor })
    if (!pub.ok) throw new Error("publish")
    const edited = await saveDraft(m.store, thing, { id: "a", data: { slug: "a", name: "B" }, expected: pub.token, actor })
    if (!edited.ok) throw new Error("save")
    const back = await saveDraft(m.store, thing, { id: "a", data: { slug: "a", name: "A" }, expected: edited.token, actor })
    expect(back).toMatchObject({ ok: true, draft: null, token: { draftVersion: null } })
    expect(m.state.drafts.size).toBe(0)
  })
})

describe("Xuất bản", () => {
  it("ghi bảng typed + revision + nhật ký, xoá nháp", async () => {
    const m = memoryStore()
    const saved = await saveDraft(m.store, thing, { id: "a", data: { slug: "a", name: "  Tên  " }, expected: fresh, actor })
    if (!saved.ok) throw new Error("save")
    const result = await publish(m.store, thing, { id: "a", data: { slug: "a", name: "  Tên  " }, expected: saved.token, actor })
    expect(result).toMatchObject({ ok: true, data: { slug: "a", name: "Tên" }, changedFields: ["slug", "name"], token: { draftVersion: null, revisionId: "rev-1" } })
    expect(m.state.published.get("a")).toEqual({ slug: "a", name: "Tên" })
    expect(m.state.drafts.size).toBe(0)
    expect(m.state.revisions).toMatchObject([{ entityId: "a", data: { slug: "a", name: "Tên" }, by: "Minh" }])
    expect(m.state.audit).toEqual([
      { actor, action: "publish", entityType: "thing", entityId: "a", entityLabel: "Tên", detail: { changedFields: ["slug", "name"], created: true } },
    ])
  })

  it("lần sau chỉ liệt kê trường đổi; không đổi gì → không thêm revision", async () => {
    const m = memoryStore()
    const first = await publish(m.store, thing, { id: "a", data: { slug: "a", name: "A" }, expected: fresh, actor })
    if (!first.ok) throw new Error("publish")
    const second = await publish(m.store, thing, { id: "a", data: { slug: "a", name: "B" }, expected: first.token, actor })
    expect(second).toMatchObject({ ok: true, changedFields: ["name"] })
    if (!second.ok) throw new Error("publish")
    const same = await publish(m.store, thing, { id: "a", data: { slug: "a", name: "B" }, expected: second.token, actor })
    expect(same).toMatchObject({ ok: true, changedFields: [], publishedAt: null })
    expect(m.state.revisions).toHaveLength(2)
    expect(m.state.audit).toHaveLength(2)
  })

  it("thiếu trường → lỗi theo trường, không ghi gì (kể cả nháp)", async () => {
    const m = memoryStore()
    const result = await publish(m.store, thing, { id: "a", data: { slug: "a", name: " " }, expected: fresh, actor })
    expect(result).toEqual({ ok: false, reason: "invalid", errors: { name: "Nhập tên." } })
    expect(m.state).toMatchObject({ drafts: new Map(), revisions: [], audit: [] })
    expect(m.state.published.size).toBe(0)
  })

  it("ràng buộc DB vỡ giữa chừng → rollback toàn bộ, báo lỗi đúng trường", async () => {
    const m = memoryStore()
    await publish(m.store, thing, { id: "a", data: { slug: "trung", name: "A" }, expected: fresh, actor })
    const saved = await saveDraft(m.store, thing, { id: "b", data: { slug: "trung", name: "B" }, expected: fresh, actor })
    if (!saved.ok) throw new Error("save")
    const result = await publish(m.store, thing, { id: "b", data: { slug: "trung", name: "B" }, expected: saved.token, actor })
    expect(result).toEqual({ ok: false, reason: "invalid", errors: { slug: "Đường dẫn đã có mục khác dùng." } })
    expect(m.state.published.has("b")).toBe(false)
    expect(m.state.drafts.has("b")).toBe(true)
    expect(m.state.revisions).toHaveLength(1)
  })

  it("kiểm tra cần bản cũ (không đổi đường dẫn) chạy trong transaction", async () => {
    const m = memoryStore()
    const first = await publish(m.store, thing, { id: "a", data: { slug: "a", name: "A" }, expected: fresh, actor })
    if (!first.ok) throw new Error("publish")
    const moved = await publish(m.store, thing, { id: "a", data: { slug: "b", name: "A" }, expected: first.token, actor })
    expect(moved).toEqual({ ok: false, reason: "invalid", errors: { slug: "Không đổi được đường dẫn." } })
  })

  it("người khác vừa xuất bản → từ chối", async () => {
    const m = memoryStore()
    await publish(m.store, thing, { id: "a", data: { slug: "a", name: "A" }, expected: fresh, actor: { id: "u2", name: "Lan" } })
    const stale = await publish(m.store, thing, { id: "a", data: { slug: "a", name: "B" }, expected: fresh, actor })
    expect(stale).toMatchObject({ ok: false, reason: "conflict", by: "Lan" })
    expect(m.state.published.get("a")?.name).toBe("A")
  })
})

describe("Xoá", () => {
  it("đang được dùng → từ chối, nêu nơi dùng", async () => {
    const m = memoryStore()
    const pub = await publish(m.store, thing, { id: "dang-dung", data: { slug: "d", name: "D" }, expected: fresh, actor })
    if (!pub.ok) throw new Error("publish")
    const result = await remove(m.store, thing, { id: "dang-dung", expected: pub.token, actor })
    expect(result).toEqual({ ok: false, reason: "in-use", usages: [{ label: "Khoá A", href: "/khoa-hoc/a" }] })
    expect(m.state.published.has("dang-dung")).toBe(true)
  })

  it("xoá bản đang chạy + nháp, ghi nhật ký", async () => {
    const m = memoryStore()
    const pub = await publish(m.store, thing, { id: "a", data: { slug: "a", name: "A" }, expected: fresh, actor })
    if (!pub.ok) throw new Error("publish")
    const saved = await saveDraft(m.store, thing, { id: "a", data: { slug: "a", name: "B" }, expected: pub.token, actor })
    if (!saved.ok) throw new Error("save")
    expect(await remove(m.store, thing, { id: "a", expected: saved.token, actor })).toEqual({ ok: true })
    expect(m.state.published.size + m.state.drafts.size).toBe(0)
    expect(m.state.audit.at(-1)).toMatchObject({ action: "delete", entityLabel: "A" })
  })
})

describe("hàm thuần", () => {
  it("sameData không phụ thuộc thứ tự khoá", () => {
    expect(sameData({ a: 1, b: [1, { c: 2, d: 3 }] }, { b: [1, { d: 3, c: 2 }], a: 1 })).toBe(true)
    expect(sameData({ a: "1" }, { a: 1 })).toBe(false)
  })

  it("changedFields", () => {
    expect(changedFields({ a: 1, b: "x" }, { a: 1, b: "y" })).toEqual(["b"])
    expect(changedFields(null, { a: 1, b: 2 })).toEqual(["a", "b"])
  })

  it("zodFieldErrors lấy câu đầu của mỗi trường", () => {
    const parsed = z.object({ a: z.string().min(2, "ngắn").regex(/x/, "thiếu x") }).safeParse({ a: "y" })
    expect(parsed.success).toBe(false)
    if (!parsed.success) expect(zodFieldErrors(parsed.error)).toEqual({ a: "ngắn" })
  })
})

describe("Khôi phục (Lịch sử, #163)", () => {
  async function twoVersions() {
    const m = memoryStore()
    const v1 = await publish(m.store, thing, { id: "a", data: { slug: "a", name: "Bản 1" }, expected: fresh, actor })
    if (!v1.ok) throw new Error("v1")
    const v2 = await publish(m.store, thing, { id: "a", data: { slug: "a", name: "Bản 2" }, expected: v1.token, actor })
    if (!v2.ok) throw new Error("v2")
    return { m, token: v2.token }
  }

  it("revision cũ thành nháp; site (bản typed) giữ nguyên tới khi Xuất bản", async () => {
    const { m, token } = await twoVersions()
    const result = await restore(m.store, thing, { id: "a", revisionId: "rev-1", expected: token, actor })
    expect(result).toMatchObject({ ok: true, data: { slug: "a", name: "Bản 1" }, draft: { version: 1 }, token: { draftVersion: 1, revisionId: "rev-2" } })
    expect(m.state.published.get("a")).toEqual({ slug: "a", name: "Bản 2" })
    expect(m.state.drafts.get("a")?.data).toEqual({ slug: "a", name: "Bản 1" })
    expect(m.state.audit.at(-1)).toMatchObject({ action: "restore", detail: { revisionId: "rev-1" } })
    expect(m.state.revisions).toHaveLength(2)

    if (!result.ok) return
    const published = await publish(m.store, thing, { id: "a", data: result.data, expected: result.token, actor })
    expect(published).toMatchObject({ ok: true, changedFields: ["name"] })
    expect(m.state.published.get("a")).toEqual({ slug: "a", name: "Bản 1" })
  })

  it("khôi phục đúng bản đang trên site → bỏ nháp (Khớp với bản trên site)", async () => {
    const { m, token } = await twoVersions()
    const saved = await saveDraft(m.store, thing, { id: "a", data: { slug: "a", name: "Đang sửa" }, expected: token, actor })
    if (!saved.ok) throw new Error("save")
    const result = await restore(m.store, thing, { id: "a", revisionId: "rev-2", expected: saved.token, actor })
    expect(result).toMatchObject({ ok: true, draft: null, token: { draftVersion: null } })
    expect(m.state.drafts.size).toBe(0)
  })

  it("mốc cũ → Conflict, không đổi nháp", async () => {
    const { m, token } = await twoVersions()
    await saveDraft(m.store, thing, { id: "a", data: { slug: "a", name: "Của Lan" }, expected: token, actor: { id: "u2", name: "Lan" } })
    const result = await restore(m.store, thing, { id: "a", revisionId: "rev-1", expected: token, actor })
    expect(result).toMatchObject({ ok: false, reason: "conflict", by: "Lan" })
    expect(m.state.drafts.get("a")?.data).toEqual({ slug: "a", name: "Của Lan" })
  })

  it("revision của mục khác / không có → not-found", async () => {
    const { m, token } = await twoVersions()
    expect(await restore(m.store, thing, { id: "a", revisionId: "rev-9", expected: token, actor })).toEqual({ ok: false, reason: "not-found" })
  })
})

describe("Mất phản hồi: bản mới hơn là của chính lần ghi trước (#250)", () => {
  const lan = { id: "u2", name: "Lan" }
  const d = (name: string) => ({ slug: "a", name })
  /** Mục đã xuất bản "Bản 1"; form của Minh mở ở mốc này. */
  async function opened() {
    const m = memoryStore()
    const pub = await publish(m.store, thing, { id: "a", data: d("Bản 1"), expected: fresh, actor })
    if (!pub.ok) throw new Error("publish")
    return { m, expected: pub.token }
  }

  it("Lưu nháp lại (nội dung cũ hoặc gõ thêm) → lưu tiếp; không kèm lần trước thì vẫn là xung đột", async () => {
    const { m, expected } = await opened()
    await saveDraft(m.store, thing, { id: "a", data: d("Lần 1"), expected, actor })
    expect(await saveDraft(m.store, thing, { id: "a", data: d("Lần 2"), expected, actor })).toMatchObject({ ok: false, reason: "conflict" })
    const retry = await saveDraft(m.store, thing, { id: "a", data: d("Lần 2"), expected, actor, unconfirmed: [d("Lần 1")] })
    expect(retry).toMatchObject({ ok: true, token: { draftVersion: 2 } })
    expect(m.state.drafts.get("a")?.data).toEqual(d("Lần 2"))
  })

  it("mục mới: lần lưu đầu mất phản hồi, bấm lại → lưu tiếp", async () => {
    const m = memoryStore()
    await saveDraft(m.store, thing, { id: "a", data: d("Mới"), expected: fresh, actor, exists: false })
    expect(await saveDraft(m.store, thing, { id: "a", data: d("Mới"), expected: fresh, actor, exists: false, unconfirmed: [d("Mới")] })).toMatchObject({ ok: true })
  })

  it("mất nhiều lần liên tiếp: khớp lần nào cũng được", async () => {
    const { m, expected } = await opened()
    await saveDraft(m.store, thing, { id: "a", data: d("1"), expected, actor })
    await saveDraft(m.store, thing, { id: "a", data: d("2"), expected, actor, unconfirmed: [d("1")] })
    // Lần 3 không tới server.
    expect(await saveDraft(m.store, thing, { id: "a", data: d("4"), expected, actor, unconfirmed: [d("1"), d("2"), d("3")] })).toMatchObject({ ok: true })
  })

  it("người khác lưu sau lần đó → vẫn từ chối, kể cả khi trùng nội dung", async () => {
    for (const name of ["Của Lan", "Lần 1"]) {
      const { m, expected } = await opened()
      const lost = await saveDraft(m.store, thing, { id: "a", data: d("Lần 1"), expected, actor })
      if (!lost.ok) throw new Error("save")
      await saveDraft(m.store, thing, { id: "a", data: d(name), expected: lost.token, actor: lan })
      const retry = await saveDraft(m.store, thing, { id: "a", data: d("Lần 2"), expected, actor, unconfirmed: [d("Lần 1")] })
      expect(retry).toMatchObject({ ok: false, reason: "conflict", by: "Lan" })
      expect(m.state.drafts.get("a")?.data).toEqual(d(name))
    }
  })

  it("chính mình lưu nội dung khác ở tab khác → vẫn từ chối", async () => {
    const { m, expected } = await opened()
    await saveDraft(m.store, thing, { id: "a", data: d("Tab kia"), expected, actor })
    expect(await saveDraft(m.store, thing, { id: "a", data: d("Lần 2"), expected, actor, unconfirmed: [d("Lần 1")] })).toMatchObject({ ok: false, reason: "conflict" })
  })

  it("lưu trùng bản trên site (nháp bị bỏ) rồi mất phản hồi → lưu tiếp", async () => {
    const { m, expected } = await opened()
    const draft = await saveDraft(m.store, thing, { id: "a", data: d("Nháp"), expected, actor })
    if (!draft.ok) throw new Error("save")
    await saveDraft(m.store, thing, { id: "a", data: d("Bản 1"), expected: draft.token, actor })
    expect(await saveDraft(m.store, thing, { id: "a", data: d("X"), expected: draft.token, actor, unconfirmed: [d("Bản 1")] })).toMatchObject({ ok: true })
  })

  it("Xuất bản lại → thành công, không thêm revision; dữ liệu so sau khi chuẩn hoá", async () => {
    const { m, expected } = await opened()
    const sent = d("  Bản 2 ")
    await publish(m.store, thing, { id: "a", data: sent, expected, actor })
    const retry = await publish(m.store, thing, { id: "a", data: sent, expected, actor, unconfirmed: [sent] })
    expect(retry).toMatchObject({ ok: true, changedFields: [], token: { draftVersion: null, revisionId: "rev-2" } })
    expect(m.state.revisions).toHaveLength(2)
  })

  it("Xuất bản mất phản hồi rồi Lưu nháp → lưu tiếp, trả bản đang trên site cho form", async () => {
    const { m, expected } = await opened()
    await publish(m.store, thing, { id: "a", data: d("Bản 2"), expected, actor })
    const saved = await saveDraft(m.store, thing, { id: "a", data: d("Sửa tiếp"), expected, actor, unconfirmed: [d("Bản 2")] })
    expect(saved).toMatchObject({ ok: true, published: d("Bản 2"), token: { draftVersion: 1, revisionId: "rev-2" } })
  })

  it("sau lần Xuất bản đó người khác đã lưu nháp trùng số version với mốc cũ → vẫn từ chối", async () => {
    const { m, expected } = await opened()
    const draft = await saveDraft(m.store, thing, { id: "a", data: d("Nháp"), expected, actor })
    if (!draft.ok) throw new Error("save")
    const lost = await publish(m.store, thing, { id: "a", data: d("Bản 2"), expected: draft.token, actor })
    if (!lost.ok) throw new Error("publish")
    await saveDraft(m.store, thing, { id: "a", data: d("Của Lan"), expected: lost.token, actor: lan })
    const retry = await publish(m.store, thing, { id: "a", data: d("Bản 2"), expected: draft.token, actor, unconfirmed: [d("Bản 2")] })
    expect(retry).toMatchObject({ ok: false, reason: "conflict", by: "Lan" })
    expect(m.state.drafts.get("a")?.data).toEqual(d("Của Lan"))
  })
})

describe("Mục bị xoá khi đang sửa (#251)", () => {
  const data = { slug: "a", name: "Sửa dở" }
  const gone = { ok: false, reason: "deleted" }

  it("nháp chưa từng xuất bản: Lưu, Xuất bản, Xoá đều báo đã bị xoá, không tạo lại mục", async () => {
    const m = memoryStore()
    const saved = await saveDraft(m.store, thing, { id: "a", data, expected: fresh, actor })
    if (!saved.ok) throw new Error("save")
    await remove(m.store, thing, { id: "a", expected: saved.token, actor })
    const input = { id: "a", data, expected: saved.token, actor, exists: true }
    expect(await saveDraft(m.store, thing, input)).toEqual(gone)
    expect(await publish(m.store, thing, input)).toEqual(gone)
    expect(await remove(m.store, thing, input)).toEqual(gone)
    expect(m.state.drafts.size + m.state.published.size).toBe(0)
  })

  it("mục đã xuất bản: revision còn nên mốc vẫn khớp, vẫn nhận ra đã bị xoá", async () => {
    const m = memoryStore()
    const pub = await publish(m.store, thing, { id: "a", data, expected: fresh, actor })
    if (!pub.ok) throw new Error("publish")
    await remove(m.store, thing, { id: "a", expected: pub.token, actor })
    const input = { id: "a", data, expected: pub.token, actor, exists: true }
    expect(await saveDraft(m.store, thing, input)).toEqual(gone)
    expect(await publish(m.store, thing, input)).toEqual(gone)
    expect(await restore(m.store, thing, { ...input, revisionId: "rev-1" })).toEqual(gone)
  })

  it("mục của seed (chưa có mốc nào) bị xoá → nhận ra nhờ `exists`; mục mới thật thì vẫn lưu được", async () => {
    const m = memoryStore()
    expect(await saveDraft(m.store, thing, { id: "a", data, expected: fresh, actor, exists: true })).toEqual(gone)
    expect(await saveDraft(m.store, thing, { id: "a", data, expected: fresh, actor, exists: false })).toMatchObject({ ok: true })
  })
})
