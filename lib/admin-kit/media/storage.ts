import { createReadStream } from "node:fs"
import { mkdir, rename, rm, stat, writeFile } from "node:fs/promises"
import path from "node:path"
import { Readable } from "node:stream"

// Lớp lưu trữ chung cho file ảnh (#162, plan §4). Code upload / phục vụ ảnh chỉ biết interface này; đổi nơi
// lưu (ổ đĩa local → S3/R2) là đổi cấu hình (`MEDIA_STORAGE`, lib/admin/media-storage.ts), không đổi code.
//
// Khoá (key) là đường dẫn tương đối dạng `a/b/c.webp`: chữ, số, `-`, `_`, `.`; không `..`, không bắt đầu
// bằng `/`. Với S3/R2, khoá dùng nguyên làm object key.

export type StoredObject = {
  /** Nội dung, đọc dần (không nạp cả file vào bộ nhớ). */
  body: ReadableStream<Uint8Array>
  contentType: string
  size: number
}

export interface MediaStorage {
  /** Ghi (hoặc ghi đè) một object. */
  put(key: string, data: Uint8Array, contentType: string): Promise<void>
  /** Đọc một object; không có → null. */
  get(key: string): Promise<StoredObject | null>
  /** Xoá mọi object có khoá bắt đầu bằng `prefix/` (mọi biến thể của một ảnh). Không có gì → không lỗi. */
  deletePrefix(prefix: string): Promise<void>
}

const KEY_PATTERN = /^[A-Za-z0-9_-][A-Za-z0-9._-]*(\/[A-Za-z0-9_-][A-Za-z0-9._-]*)*$/

/** Khoá hợp lệ: chặn `..`, đường dẫn tuyệt đối, ký tự lạ (khoá còn đến từ URL của route phục vụ ảnh). */
export function isValidKey(key: string): boolean {
  return key.length <= 300 && KEY_PATTERN.test(key) && !key.split("/").some((part) => part === "." || part === "..")
}

function assertKey(key: string) {
  if (!isValidKey(key)) throw new Error(`Khoá lưu trữ không hợp lệ: ${JSON.stringify(key)}`)
}

const CONTENT_TYPES: Record<string, string> = {
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
}

/**
 * Bản local: mỗi object là một file dưới `root` (thư mục bị gitignore khi dev, volume `media` trong Docker).
 * Kiểu nội dung suy từ phần mở rộng của khoá. Ghi qua file tạm rồi đổi tên: người đọc không thấy file dở.
 */
export function createLocalStorage(root: string): MediaStorage {
  const base = path.resolve(root)
  const fileOf = (key: string) => {
    assertKey(key)
    return path.join(base, ...key.split("/"))
  }
  return {
    async put(key, data, contentType) {
      const file = fileOf(key)
      if (CONTENT_TYPES[path.extname(file).toLowerCase()] !== contentType) {
        throw new Error(`Phần mở rộng của khoá ${key} không khớp ${contentType}`)
      }
      await mkdir(path.dirname(file), { recursive: true })
      const tmp = `${file}.${process.pid}.${Date.now()}.tmp`
      await writeFile(tmp, data)
      await rename(tmp, file)
    },
    async get(key) {
      if (!isValidKey(key)) return null
      const file = fileOf(key)
      const contentType = CONTENT_TYPES[path.extname(file).toLowerCase()]
      if (!contentType) return null
      const info = await stat(file).catch(() => null)
      if (!info?.isFile()) return null
      const body = Readable.toWeb(createReadStream(file)) as ReadableStream<Uint8Array>
      return { body, contentType, size: info.size }
    },
    async deletePrefix(prefix) {
      await rm(fileOf(prefix), { recursive: true, force: true })
    },
  }
}

/** Bản trong bộ nhớ — cho test của code dùng `MediaStorage`. */
export function createMemoryStorage(): MediaStorage & { keys(): string[] } {
  const objects = new Map<string, { data: Uint8Array<ArrayBuffer>; contentType: string }>()
  return {
    async put(key, data, contentType) {
      assertKey(key)
      objects.set(key, { data: new Uint8Array(data), contentType })
    },
    async get(key) {
      const object = isValidKey(key) ? objects.get(key) : undefined
      if (!object) return null
      return { body: new Blob([object.data]).stream(), contentType: object.contentType, size: object.data.byteLength }
    },
    async deletePrefix(prefix) {
      assertKey(prefix)
      for (const key of [...objects.keys()]) if (key.startsWith(`${prefix}/`)) objects.delete(key)
    },
    keys: () => [...objects.keys()].sort(),
  }
}
