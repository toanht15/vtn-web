import { mkdtemp, readdir, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"

import { afterEach, beforeEach, describe, expect, it } from "vitest"

import { createLocalStorage, createMemoryStorage, isValidKey, type MediaStorage } from "./storage"

const bytes = (text: string) => new TextEncoder().encode(text)
const read = async (storage: MediaStorage, key: string) => {
  const object = await storage.get(key)
  return object ? { text: await new Response(object.body).text(), contentType: object.contentType, size: object.size } : null
}

describe("isValidKey", () => {
  it.each(["abc/480w.webp", "0b6f-1/1920w.avif", "a_b.c/d"])("nhận %s", (key) => expect(isValidKey(key)).toBe(true))
  it.each(["", "/etc/passwd", "../x.webp", "a/../../x.webp", "a/./b.webp", "a//b.webp", "a\\b.webp", "a/.hidden", "a b.webp", "%2e%2e/x"])(
    "từ chối %s",
    (key) => expect(isValidKey(key)).toBe(false),
  )
})

// Cùng một bộ hành vi cho mọi bản MediaStorage: thêm bản S3/R2 thì chạy lại bộ này với nó.
function storageContract(name: string, make: () => Promise<{ storage: MediaStorage; cleanup?: () => Promise<void> }>) {
  describe(`MediaStorage: ${name}`, () => {
    let storage: MediaStorage
    let cleanup: (() => Promise<void>) | undefined
    beforeEach(async () => ({ storage, cleanup } = await make()))
    afterEach(async () => cleanup?.())

    it("ghi rồi đọc lại đúng nội dung, kiểu và cỡ", async () => {
      await storage.put("m1/480w.webp", bytes("hello"), "image/webp")
      expect(await read(storage, "m1/480w.webp")).toEqual({ text: "hello", contentType: "image/webp", size: 5 })
    })

    it("ghi đè cùng khoá", async () => {
      await storage.put("m1/480w.webp", bytes("a"), "image/webp")
      await storage.put("m1/480w.webp", bytes("bb"), "image/webp")
      expect((await read(storage, "m1/480w.webp"))?.text).toBe("bb")
    })

    it("khoá không có hoặc không hợp lệ → null, không ném", async () => {
      expect(await storage.get("m1/none.webp")).toBeNull()
      expect(await storage.get("../secret.webp")).toBeNull()
    })

    it("không ghi khoá không hợp lệ", async () => {
      await expect(storage.put("../x.webp", bytes("x"), "image/webp")).rejects.toThrow(/không hợp lệ/)
    })

    it("deletePrefix xoá mọi biến thể của một ảnh, không đụng ảnh khác", async () => {
      await storage.put("m1/480w.webp", bytes("1"), "image/webp")
      await storage.put("m1/480w.avif", bytes("2"), "image/avif")
      await storage.put("m10/480w.webp", bytes("3"), "image/webp")
      await storage.deletePrefix("m1")
      expect(await storage.get("m1/480w.webp")).toBeNull()
      expect(await storage.get("m1/480w.avif")).toBeNull()
      expect((await read(storage, "m10/480w.webp"))?.text).toBe("3")
      await storage.deletePrefix("m1") // xoá lần hai không lỗi
    })
  })
}

storageContract("local", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "vtn-media-"))
  return { storage: createLocalStorage(dir), cleanup: () => rm(dir, { recursive: true, force: true }) }
})
storageContract("memory", async () => ({ storage: createMemoryStorage() }))

describe("createLocalStorage", () => {
  let dir: string
  beforeEach(async () => (dir = await mkdtemp(path.join(tmpdir(), "vtn-media-"))))
  afterEach(() => rm(dir, { recursive: true, force: true }))

  it("ghi file dưới thư mục gốc, không để lại file tạm", async () => {
    const storage = createLocalStorage(dir)
    await storage.put("abc/960w.avif", bytes("x"), "image/avif")
    expect(await readdir(path.join(dir, "abc"))).toEqual(["960w.avif"])
  })

  it("từ chối phần mở rộng không khớp kiểu nội dung", async () => {
    await expect(createLocalStorage(dir).put("abc/960w.html", bytes("<script>"), "image/webp")).rejects.toThrow(/không khớp/)
  })
})
