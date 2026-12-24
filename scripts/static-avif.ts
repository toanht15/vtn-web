// `pnpm images:avif` — xuất lại mọi bản AVIF khai báo ở lib/static-avif.ts từ ảnh WebP trong public/.
import { stat } from "node:fs/promises"
import { join } from "node:path"

import sharp from "sharp"

import { STATIC_AVIF, staticAvifPath } from "@/lib/static-avif"

/** Mức nén mà chữ in trong Headbanner nhìn không khác bản WebP gốc (so ở 100%). */
const QUALITY = 58

async function main() {
  const publicFile = (path: string) => join(process.cwd(), "public", path)
  const kb = async (path: string) => Math.round((await stat(publicFile(path))).size / 1024)
  for (const [webp, widths] of Object.entries(STATIC_AVIF)) {
    const sizes = []
    for (const width of widths) {
      const avif = staticAvifPath(webp, width)
      await sharp(publicFile(webp)).resize({ width, withoutEnlargement: true }).avif({ quality: QUALITY, effort: 6 }).toFile(publicFile(avif))
      sizes.push(`${width}w ${await kb(avif)} KB`)
    }
    console.log(`${webp} ${await kb(webp)} KB → ${sizes.join(", ")}`)
  }
}

void main()
