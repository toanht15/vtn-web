"use client"

import { useCallback } from "react"

import type { Size } from "@/lib/admin-kit/media/ratio"
import { MediaPicker, type MediaRef, type PickerImage } from "@/lib/admin-kit/ui/media-picker"
import type { MediaItem } from "@/lib/admin/media"
import { getMediaAction, searchMediaAction } from "@/lib/admin/media-actions"
import { ADMIN_SECTIONS } from "@/lib/admin/paths"
import { mediaUrl, mediaVariant } from "@/lib/media"

// "Chọn từ Thư viện ảnh" của VTN (#162): MediaPicker (lib/admin-kit/ui) nối với Server Action của Thư viện
// ảnh. Cách dùng trong form một loại mục: docs/admin.md → Thư viện ảnh.

export const toPickerImage = (item: MediaItem): PickerImage => ({
  id: item.id,
  filename: item.filename,
  alt: item.alt,
  width: item.width,
  height: item.height,
  thumbUrl: mediaUrl(mediaVariant(item, 320)?.key ?? ""),
})

/** Tìm ảnh / đọc một ảnh của Thư viện ảnh cho hộp chọn ảnh (MediaPicker, MediaPickerDialog). */
export function useMediaLibrary() {
  const search = useCallback(async (query: string, page: number) => {
    const { items, total } = await searchMediaAction(query, page)
    return { items: items.map(toPickerImage), total, pageSize: 48 }
  }, [])
  const resolve = useCallback(async (id: string) => {
    const item = await getMediaAction(id)
    return item ? toPickerImage(item) : null
  }, [])
  return { search, resolve, libraryHref: ADMIN_SECTIONS.media }
}

export function MediaField({
  label,
  value,
  onChange,
  expected,
  hint,
  error,
  name,
  legacy,
  showAlt,
}: {
  label: string
  value: MediaRef | null
  onChange(value: MediaRef | null): void
  /** Cỡ mong muốn — lấy từ MEDIA_PRESETS (lib/admin/media-presets.ts). */
  expected?: Size
  hint?: string
  /** Lỗi Xuất bản của trường (`errors.<tên trường>`): thiếu ảnh hoặc thiếu alt. */
  error?: string
  name?: string
  /** Ảnh đang dùng nhưng không thuộc Thư viện ảnh (ảnh tĩnh có sẵn của site) — xem MediaPicker. */
  legacy?: { url: string; label: string }
  /** false: không có ô alt dưới ảnh (nơi dùng có ô alt riêng). */
  showAlt?: boolean
}) {
  const { search, resolve } = useMediaLibrary()
  return (
    <MediaPicker
      label={label}
      value={value}
      onChange={onChange}
      search={search}
      resolve={resolve}
      libraryHref={ADMIN_SECTIONS.media}
      expected={expected}
      hint={hint}
      error={error}
      name={name}
      legacy={legacy}
      showAlt={showAlt}
    />
  )
}
