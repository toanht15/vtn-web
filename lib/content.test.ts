import { beforeEach, describe, expect, it, vi } from "vitest"

// Xem trước (#163) không được làm nhiễm Data Cache của site: khi draftMode bật, lib/content.ts đọc thẳng DB
// + nháp, không đọc cũng không ghi cache; khách (draftMode tắt) luôn nhận bản đang chạy.
//
// `unstable_cache` được thay bằng một cache thật trong bộ nhớ (theo key, giữ tới khi xoá) để thấy rõ cái gì
// được ghi vào cache.

const state = vi.hoisted(() => ({
  preview: false,
  store: new Map<string, unknown>(),
  drafts: [] as { entityType: string; entityId: string; data: Record<string, unknown> }[],
}))

vi.mock("server-only", () => ({}))
vi.mock("next/headers", () => ({
  draftMode: async () => ({ isEnabled: state.preview }),
}))
vi.mock("next/cache", () => ({
  unstable_cache:
    <A extends unknown[], R>(fn: (...args: A) => Promise<R>, keyParts: string[]) =>
    async (...args: A): Promise<R> => {
      const key = keyParts.join("/")
      if (!state.store.has(key)) state.store.set(key, await fn(...args))
      return state.store.get(key) as R
    },
}))
vi.mock("@/lib/db/server", () => ({ getContentDb: () => ({ fake: "db" }) }))
vi.mock("@/lib/db/read-drafts", () => ({ readPreviewDrafts: async () => state.drafts }))

const { cachedRead, isPreview } = await import("./content")
const { CONTENT_TAGS } = await import("./content-tags")

type Label = { label: string; drafts: number }

/** Hàm đọc giả: bản đang chạy là "Báo chí"; có nháp thì lấy tên trong nháp. */
const read = vi.fn(async (_db: unknown, drafts: readonly { data: Record<string, unknown> }[]): Promise<Label> => ({
  label: drafts.length ? String(drafts[0].data.label) : "Báo chí",
  drafts: drafts.length,
}))

beforeEach(() => {
  state.preview = false
  state.store.clear()
  state.drafts = [{ entityType: "category", entityId: "c1", data: { label: "Báo chí (NHÁP)" } }]
  read.mockClear()
})

describe("cachedRead + Xem trước", () => {
  it("khách: đọc qua Data Cache, không bao giờ kèm nháp", async () => {
    const get = cachedRead("test", "v1", CONTENT_TAGS.courses, read)
    expect(await get()).toEqual({ label: "Báo chí", drafts: 0 })
    expect(await get()).toEqual({ label: "Báo chí", drafts: 0 })
    expect(read).toHaveBeenCalledTimes(1)
    expect(read.mock.calls[0][1]).toEqual([])
  })

  it("xem trước: đọc thẳng DB + nháp, không đọc cache cũ", async () => {
    const get = cachedRead("test", "v1", CONTENT_TAGS.courses, read)
    await get() // khách làm đầy cache
    state.preview = true
    expect(await isPreview()).toBe(true)
    expect(await get()).toEqual({ label: "Báo chí (NHÁP)", drafts: 1 })
    expect(read).toHaveBeenCalledTimes(2)
  })

  it("xem trước khi cache đang trống: bản nháp không bị ghi vào cache — khách sau đó vẫn thấy bản đang chạy", async () => {
    const get = cachedRead("test", "v1", CONTENT_TAGS.courses, read)
    state.preview = true
    expect((await get()).label).toBe("Báo chí (NHÁP)")
    expect(state.store.size).toBe(0)

    state.preview = false
    expect((await get()).label).toBe("Báo chí")
    expect([...state.store.values()]).toEqual([{ label: "Báo chí", drafts: 0 }])
  })

  it("ngoài request (draftMode ném lỗi) → không xem trước", async () => {
    const headers = await import("next/headers")
    const spy = vi.spyOn(headers, "draftMode").mockRejectedValueOnce(new Error("outside request"))
    expect(await isPreview()).toBe(false)
    spy.mockRestore()
  })
})
