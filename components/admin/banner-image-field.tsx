"use client"

import { useEffect, useState } from "react"

import type { BannerImageValue } from "@/lib/admin/entities/banner-image"
import { getMediaAction } from "@/lib/admin/media-actions"
import { mediaPreset } from "@/lib/admin/media-presets"
import type { SiteImage } from "@/lib/media"

import { MediaField } from "./media-field"

// Ảnh của banner (#168): chọn từ Thư viện ảnh (MediaField), hoặc giữ ảnh tĩnh có sẵn của site (dữ liệu seed,
// đường dẫn trong public/) cho tới khi đổi. Alt nằm ở ô riêng của banner, không dưới từng ảnh.

export function BannerImageField({
  label,
  value,
  onChange,
  preset,
  error,
  name,
  hint,
}: {
  label: string
  value: BannerImageValue | null
  /** `pickedAlt`: alt mặc định của ảnh vừa chọn trong Thư viện (để điền sẵn ô alt còn trống). */
  onChange(value: BannerImageValue | null, pickedAlt?: string): void
  /** Chỗ đặt ảnh trong MEDIA_PRESETS (lib/admin/media-presets.ts): cỡ cần + cảnh báo sai tỉ lệ. */
  preset: string
  error?: string
  name?: string
  hint?: string
}) {
  return (
    <MediaField
      label={label}
      name={name}
      value={value && "mediaId" in value ? { mediaId: value.mediaId, alt: "" } : null}
      legacy={value && "path" in value ? { url: value.path, label: `Ảnh có sẵn của site (${value.path})` } : undefined}
      showAlt={false}
      onChange={(ref) => (ref ? onChange({ mediaId: ref.mediaId }, ref.alt) : onChange(null))}
      expected={mediaPreset(preset) ?? undefined}
      error={error}
      hint={hint}
    />
  )
}

/**
 * Ảnh của banner ra hình dạng site vẽ được (xem trước trực tiếp trong form): ảnh tĩnh dùng ngay, ảnh Thư viện
 * đọc biến thể qua Server Action. Chưa có / đang đọc → null.
 */
export function useSiteImage(value: BannerImageValue | null): SiteImage | null {
  const mediaId = value && "mediaId" in value ? value.mediaId : null
  const [loaded, setLoaded] = useState<{ id: string; image: SiteImage | null } | null>(null)
  useEffect(() => {
    if (!mediaId || loaded?.id === mediaId) return
    let alive = true
    void getMediaAction(mediaId)
      .then((item) => {
        if (!alive) return
        setLoaded({
          id: mediaId,
          image: item
            ? { width: item.width, height: item.height, variants: item.variants.map(({ key, width, height, format }) => ({ key, width, height, format })) }
            : null,
        })
      })
      .catch(() => alive && setLoaded({ id: mediaId, image: null }))
    return () => {
      alive = false
    }
  }, [mediaId, loaded?.id])
  if (!value) return null
  if ("path" in value) return value.path
  return loaded?.id === value.mediaId ? loaded.image : null
}
