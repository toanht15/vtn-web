// Headbanner và Banner nghề nghiệp như các loại mục của Nháp / Xuất bản (#168): tên loại mục, trang có
// Headbanner, dữ liệu form, cách đổi dữ liệu form thành cột bảng typed — dùng chung cho Xuất bản
// (lib/admin/entities/headbanner.ts, career-banner.ts) và Xem trước (`overlayBannerDrafts`, gọi trong
// readBanners). Site không import khu admin, nên phần dùng chung nằm ở đây. Chỉ có hàm thuần: form client
// của Trang quản trị import file này.
import type { PreviewDraft } from "./draft-overlay"
import type * as s from "./schema"

export const HEADBANNER_ENTITY = "headbanner"
export const CAREER_BANNER_ENTITY = "career-banner"

/** Trang có Headbanner — giống enum `headbanner_page` (lib/db/schema.ts). */
export type HeadbannerPage = "home" | "khoa-hoc" | "blog" | "lien-he" | "lop-hoc-thuc-te"

/**
 * Cấu hình từng trang có Headbanner: tên trong Trang quản trị, trang của site (Xem trước), cỡ ảnh cần
 * (`MEDIA_PRESETS`, lib/admin/media-presets.ts — lấy từ ảnh Dev Handoff v1.0 trong public/) và trang có cần
 * `<h1>` ẩn không (Blog đã có `<h1>` thật).
 */
export const HEADBANNER_PAGES: readonly {
  page: HeadbannerPage
  label: string
  path: string
  preset: string
  mobilePreset: string
  hiddenTitle: boolean
}[] = [
  { page: "home", label: "Trang chủ", path: "/", preset: "headbanner", mobilePreset: "headbanner-mobile", hiddenTitle: true },
  { page: "khoa-hoc", label: "Khoá học", path: "/khoa-hoc", preset: "headbanner", mobilePreset: "headbanner-mobile", hiddenTitle: true },
  { page: "blog", label: "Blog và Bài viết", path: "/blog", preset: "headbanner", mobilePreset: "headbanner-mobile", hiddenTitle: false },
  { page: "lien-he", label: "Liên hệ", path: "/lien-he", preset: "headbanner-thap", mobilePreset: "headbanner-thap-mobile", hiddenTitle: true },
  {
    page: "lop-hoc-thuc-te",
    label: "Lớp học thực tế",
    path: "/lop-hoc-thuc-te",
    preset: "headbanner-thap",
    mobilePreset: "headbanner-thap-mobile",
    hiddenTitle: true,
  },
]

export const headbannerPageInfo = (page: HeadbannerPage) => HEADBANNER_PAGES.find((info) => info.page === page)!

// ── Dữ liệu form ─────────────────────────────────────────────────────────

/** Ảnh của banner trong dữ liệu form: ảnh từ Thư viện ảnh, hoặc ảnh tĩnh có sẵn trong public/ (dữ liệu cũ). */
export type BannerImageValue = { mediaId: string } | { path: string }

/** Một slide của Headbanner. `key`: đường dẫn (slug) cố định của slide, chỉ để phân biệt các slide. */
export type HeadbannerSlideValues = {
  key: string
  image: BannerImageValue | null
  mobileImage: BannerImageValue | null
  alt: string
  href: string
}

/** Headbanner của một trang: `<h1>` ẩn + các slide theo thứ tự hiện. */
export type HeadbannerValues = { page: HeadbannerPage; title: string; slides: HeadbannerSlideValues[] }

/** Banner nghề nghiệp. Giữ cả trường của hai chế độ để đổi qua lại không mất chữ; Xuất bản bỏ trường của chế độ kia. */
export type CareerBannerValues = {
  mode: "text" | "image"
  href: string
  image: BannerImageValue | null
  mobileImage: BannerImageValue | null
  label: string
  title: string
  labelScale: number
  titleScale: number
  alt: string
}

/** Cỡ chữ mặc định (%) của Banner nghề nghiệp — DB lưu NULL. */
export const DEFAULT_TEXT_SCALE = 100

/** Giống CHECK `*_slug_format` trong lib/db/schema.ts. */
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/
/** Ảnh tĩnh: đường dẫn tuyệt đối trong public/, không `..`, không `//` (không trỏ ra host khác). */
export const STATIC_IMAGE_PATTERN = /^\/(?!\/)(?!.*\.\.)[A-Za-z0-9._\-/]+\.(webp|avif|jpe?g|png)$/
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Cột ảnh từ giá trị form: `{ path, mediaId }`, đúng một trong hai khác null. */
export function imageColumns(value: BannerImageValue | null): { path: string | null; mediaId: string | null } {
  if (!value) return { path: null, mediaId: null }
  return "mediaId" in value ? { path: null, mediaId: value.mediaId } : { path: value.path, mediaId: null }
}

/** Giá trị form từ cột ảnh. */
export function imageValue(path: string | null, mediaId: string | null): BannerImageValue | null {
  if (mediaId) return { mediaId }
  return path ? { path } : null
}

type SlideRow = typeof s.headbannerSlides.$inferSelect
type SlideInsert = Omit<SlideRow, "id">
type PageRow = typeof s.headbannerPages.$inferSelect
type CareerRow = typeof s.careerBanners.$inferSelect

/** Cột bảng `headbanner_slides` của một slide. Link bỏ trống → NULL. */
export function slideColumns(page: HeadbannerPage, slide: HeadbannerSlideValues, position: number): SlideInsert {
  const image = imageColumns(slide.image)
  const mobile = imageColumns(slide.mobileImage)
  return {
    page,
    slug: slide.key,
    image: image.path,
    imageMediaId: image.mediaId,
    mobileImage: mobile.path,
    mobileImageMediaId: mobile.mediaId,
    alt: slide.alt,
    href: slide.href || null,
    position,
  }
}

export const toSlideValues = (row: SlideRow): HeadbannerSlideValues => ({
  key: row.slug,
  image: imageValue(row.image, row.imageMediaId),
  mobileImage: imageValue(row.mobileImage, row.mobileImageMediaId),
  alt: row.alt,
  href: row.href ?? "",
})

/** Cột bảng `career_banners` (trừ `placement`). Trường của chế độ kia → NULL (CHECK `career_banners_mode_fields`). */
export function careerColumns(data: CareerBannerValues): Omit<CareerRow, "id" | "placement"> {
  const image = imageColumns(data.image)
  const mobile = imageColumns(data.mobileImage)
  const scale = (value: number) => (value === DEFAULT_TEXT_SCALE ? null : value)
  const text = data.mode === "text"
  return {
    mode: data.mode,
    href: data.href,
    image: image.path,
    imageMediaId: image.mediaId,
    mobileImage: mobile.path,
    mobileImageMediaId: mobile.mediaId,
    label: text ? data.label : null,
    title: text ? data.title : null,
    labelScale: text ? scale(data.labelScale) : null,
    titleScale: text ? scale(data.titleScale) : null,
    alt: text ? null : data.alt,
  }
}

export const toCareerValues = (row: CareerRow): CareerBannerValues => ({
  mode: row.mode,
  href: row.href,
  image: imageValue(row.image, row.imageMediaId),
  mobileImage: imageValue(row.mobileImage, row.mobileImageMediaId),
  label: row.label ?? "",
  title: row.title ?? "",
  labelScale: row.labelScale ?? DEFAULT_TEXT_SCALE,
  titleScale: row.titleScale ?? DEFAULT_TEXT_SCALE,
  alt: row.alt ?? "",
})

// ── Xem trước ────────────────────────────────────────────────────────────

/** Ảnh trong nháp: đúng hình dạng thì giữ, sai thì null. */
export function draftImage(value: unknown): BannerImageValue | null {
  if (typeof value !== "object" || value === null) return null
  const record = value as Record<string, unknown>
  if (typeof record.mediaId === "string" && UUID.test(record.mediaId)) return { mediaId: record.mediaId }
  if (typeof record.path === "string" && STATIC_IMAGE_PATTERN.test(record.path)) return { path: record.path }
  return null
}

const draftString = (value: unknown, fallback: string) => (typeof value === "string" ? value.trim() : fallback)

/**
 * Chồng nháp Headbanner / Banner nghề nghiệp lên dòng bảng typed (#163, plan §7.2). Slide trong nháp chưa có
 * ảnh máy tính (chưa đủ để hiện) bị bỏ qua; slide trùng đường dẫn chỉ giữ slide đầu.
 */
export function overlayBannerDrafts(
  rows: { pages: PageRow[]; slides: SlideRow[]; career: CareerRow[] },
  drafts: readonly PreviewDraft[],
): { pages: PageRow[]; slides: SlideRow[]; career: CareerRow[] } {
  let { pages, slides, career } = rows
  for (const draft of drafts) {
    if (draft.entityType === HEADBANNER_ENTITY) {
      const page = pages.find((row) => row.id === draft.entityId)
      if (!page) continue
      pages = pages.map((row) => (row === page ? { ...row, title: draftString(draft.data.title, row.title) } : row))
      if (!Array.isArray(draft.data.slides)) continue
      const seen = new Set<string>()
      const next: SlideRow[] = []
      for (const item of draft.data.slides as unknown[]) {
        if (typeof item !== "object" || item === null) continue
        const slide = item as Record<string, unknown>
        const key = draftString(slide.key, "")
        const image = draftImage(slide.image)
        if (!SLUG.test(key) || !image || seen.has(key)) continue
        seen.add(key)
        const values: HeadbannerSlideValues = {
          key,
          image,
          mobileImage: draftImage(slide.mobileImage),
          alt: draftString(slide.alt, ""),
          href: draftString(slide.href, ""),
        }
        next.push({ id: `${page.id}:${key}`, ...slideColumns(page.page, values, next.length) })
      }
      slides = [...slides.filter((row) => row.page !== page.page), ...next]
    } else if (draft.entityType === CAREER_BANNER_ENTITY) {
      career = career.map((row) => {
        if (row.id !== draft.entityId) return row
        const current = toCareerValues(row)
        const data = draft.data
        const scale = (value: unknown, fallback: number) =>
          typeof value === "number" && Number.isInteger(value) && value >= 70 && value <= 140 ? value : fallback
        const merged: CareerBannerValues = {
          mode: data.mode === "text" || data.mode === "image" ? data.mode : current.mode,
          href: draftString(data.href, "") || current.href,
          image: draftImage(data.image) ?? current.image,
          mobileImage: draftImage(data.mobileImage) ?? current.mobileImage,
          label: draftString(data.label, current.label),
          title: draftString(data.title, current.title),
          labelScale: scale(data.labelScale, current.labelScale),
          titleScale: scale(data.titleScale, current.titleScale),
          alt: draftString(data.alt, current.alt),
        }
        return { ...row, ...careerColumns(merged) }
      })
    }
  }
  return { pages, slides, career }
}
