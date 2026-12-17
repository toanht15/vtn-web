import type { SiteImage } from "@/lib/media"

// Banner nghề nghiệp (HOME-07) — xem CONTEXT.md → Banner nghề nghiệp.
// Hai chế độ; kiểu dữ liệu buộc mỗi chế độ có đúng bộ field của nó.

type CareerBannerBase = {
  /** Bấm banner dẫn tới đâu (mặc định trang Khoá học). */
  href: string
  /** Ảnh website/tablet 1920×384: ảnh tĩnh trong public/ hoặc ảnh từ Thư viện ảnh (#168). */
  image: SiteImage
  /** Ảnh điện thoại 1080×1080. */
  mobileImage: SiteImage
}

export type CareerBanner =
  | (CareerBannerBase & {
      /** "Hình + chữ" (mặc định): ảnh nền KHÔNG chữ + mảng xanh do code vẽ + chữ thật. */
      mode: "text"
      label: string
      /** Tối đa 2 dòng; xuống dòng bằng "\n". */
      title: string
      /** Cỡ nhãn, % (70–140). */
      labelScale?: number
      /** Cỡ tiêu đề, % (70–140). */
      titleScale?: number
    })
  | (CareerBannerBase & {
      /** "Chỉ hình": ảnh đã thiết kế sẵn chữ — alt phải mô tả đúng chữ trong ảnh. */
      mode: "image"
      alt: string
    })

/** Phần trăm cỡ chữ → hệ số, giới hạn 70–140%. */
export function textScale(percent: number | undefined): number {
  if (percent === undefined || Number.isNaN(percent)) return 1
  return Math.min(140, Math.max(70, percent)) / 100
}

/** Mảng xanh website/tablet (viewBox 1920×384) — lấy nguyên từ bản dựng v0.3. */
export const CAREER_BLOB_PATH = "M0 0 L1070 0 L1071 8 L1073 16 L1075 24 L1077 32 L1078 40 L1079 48 L1081 56 L1082 64 L1083 72 L1084 80 L1085 88 L1086 96 L1086 104 L1087 112 L1087 120 L1087 128 L1087 136 L1087 144 L1087 152 L1087 160 L1087 168 L1086 176 L1085 184 L1084 192 L1083 200 L1081 208 L1080 216 L1078 224 L1076 232 L1074 240 L1071 248 L1069 256 L1066 264 L1063 272 L1059 280 L1055 288 L1051 296 L1046 304 L1041 312 L1036 320 L1029 328 L1024 336 L1017 344 L1009 352 L1001 360 L1000 368 L983 376 L975 384 L342 384 L330 376 L317 368 L305 360 L293 352 L280 344 L269 336 L258 328 L247 320 L237 312 L227 304 L217 296 L208 288 L197 280 L188 272 L178 264 L170 256 L161 248 L152 240 L143 232 L135 224 L126 216 L118 208 L110 200 L102 192 L95 184 L86 176 L79 168 L71 160 L64 152 L56 144 L49 136 L41 128 L34 120 L27 112 L20 104 L13 96 L5 88 L0 80 L0 72 L0 64 L0 56 L0 48 L0 40 L0 32 L0 24 L0 16 L0 8 L0 0Z"

/** Vòm cong điện thoại (viewBox 1200×1200) — từ ≈54% chiều cao xuống đáy. */
export const CAREER_DOME_PATH = "M0 887C150 780 380 646 640 646C900 646 1080 730 1200 884V1200H0Z"
