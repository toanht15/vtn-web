import type { Size } from "@/lib/admin-kit/media/ratio"

// Cỡ ảnh mong muốn của từng chỗ đặt ảnh trên site (Dev Handoff v1.0, ảnh có sẵn trong public/). Màn Thư viện
// ảnh dùng để cảnh báo ảnh sai tỉ lệ; hộp "Chọn từ Thư viện ảnh" nhận một cỡ qua prop `expected`.

export type MediaPreset = Size & { slug: string; label: string }

export const MEDIA_PRESETS = [
  { slug: "headbanner", label: "Headbanner (máy tính)", width: 1920, height: 720 },
  { slug: "headbanner-mobile", label: "Headbanner (điện thoại)", width: 1200, height: 1200 },
  { slug: "banner-nghe-nghiep", label: "Banner nghề nghiệp (máy tính)", width: 1920, height: 384 },
  { slug: "anh-vuong", label: "Ảnh vuông / banner điện thoại", width: 1080, height: 1080 },
  { slug: "anh-bai-viet", label: "Ảnh khoá học / bài viết", width: 1600, height: 1000 },
] as const satisfies readonly MediaPreset[]

export type MediaPresetSlug = (typeof MEDIA_PRESETS)[number]["slug"]

export function mediaPreset(slug: string | undefined): MediaPreset | null {
  return MEDIA_PRESETS.find((preset) => preset.slug === slug) ?? null
}
