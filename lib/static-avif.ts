// Bản AVIF nhỏ hơn của các ảnh tĩnh nặng trong `public/` (Headbanner, Banner nghề nghiệp, dải logo đối tác).
// Khoá là đường dẫn WebP đang dùng (cũng là đường dẫn lưu trong DB), giá trị là các chiều rộng đã xuất:
// "/home/x.webp" + 1080 → "/home/x-1080.avif". Trình duyệt không đọc được AVIF vẫn dùng WebP như cũ.
//
// Thêm hoặc thay ảnh: sửa danh sách này rồi chạy `pnpm images:avif` (scripts/static-avif.ts), commit cả file .avif.
// lib/static-avif.test.ts báo lỗi khi thiếu file.

const MOBILE = [750, 1080]
const DESKTOP = [1280, 1920]

export const STATIC_AVIF: Readonly<Record<string, readonly number[]>> = {
  "/home/bannermobile-home01-headbanner.webp": MOBILE,
  "/home/banner-home01-headbanner.webp": DESKTOP,
  "/home/banner-home07-infobanner.webp": DESKTOP,
  // Cao 220px trên điện thoại, 432px trên máy tính: cần đủ cỡ gốc ở cả hai mới nét.
  "/home/dstruong-home03-doitac.webp": [2904],
  "/course/bannermobile-course01-headbanner.webp": MOBILE,
  "/course/banner-course01-headbanner.webp": DESKTOP,
  "/blog/bannermobile-blog01-headbanner.webp": MOBILE,
  "/blog/banner-blog01-headbanner.webp": DESKTOP,
}

export const staticAvifPath = (webp: string, width: number) => webp.replace(/\.webp$/, `-${width}.avif`)

/** `srcset` AVIF của một ảnh tĩnh; `null` khi ảnh không có bản AVIF. */
export function staticAvifSrcSet(webp: string): string | null {
  const widths = Object.hasOwn(STATIC_AVIF, webp) ? STATIC_AVIF[webp] : null
  return widths ? widths.map((width) => `${staticAvifPath(webp, width)} ${width}w`).join(", ") : null
}
