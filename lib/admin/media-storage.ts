import path from "node:path"

import { createLocalStorage, type MediaStorage } from "@/lib/admin-kit/media/storage"

// Chọn lớp lưu trữ ảnh theo cấu hình (#162). Đổi nơi lưu = đổi biến môi trường, không đổi code:
//
//   MEDIA_STORAGE=local (mặc định) — ghi ổ đĩa ở MEDIA_DIR (mặc định ./.media khi dev, bị gitignore;
//                                    image Docker đặt /app/media = volume `media` trong compose.yaml)
//   MEDIA_STORAGE=s3              — S3/R2: chưa viết (plan §4). Viết một MediaStorage mới trong
//                                    lib/admin-kit/media và chạy lại bộ test hợp đồng ở storage.test.ts.

const holder = globalThis as typeof globalThis & { __vtnMediaStorage?: MediaStorage }

export function mediaStorageFromEnv(env: NodeJS.ProcessEnv = process.env): MediaStorage {
  const kind = env.MEDIA_STORAGE || "local"
  if (kind === "local") return createLocalStorage(path.resolve(env.MEDIA_DIR || ".media"))
  throw new Error(`MEDIA_STORAGE=${kind} chưa được hỗ trợ (chỉ có "local"). Xem lib/admin/media-storage.ts.`)
}

export function getMediaStorage(): MediaStorage {
  holder.__vtnMediaStorage ??= mediaStorageFromEnv()
  return holder.__vtnMediaStorage
}
