import type { NextConfig } from "next"

// Header bảo mật (#224) — test: e2e/security-headers.spec.ts, giải thích: docs/admin.md → Header bảo mật.
// Chưa có CSP đầy đủ (script-src…). HSTS không đặt ở đây: TLS kết thúc ở Cloudflare, bật ở đó.
const SITE_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
]

// Trang quản trị: không trang nào được nhúng nó vào iframe, kể cả chính site (Xem trước mở tab riêng).
// X-Frame-Options cho trình duyệt cũ chưa hiểu frame-ancestors. Referrer chỉ gửi trong cùng origin: URL admin
// có thể chứa token đặt mật khẩu, id Lead, từ khoá tìm kiếm.
const ADMIN_HEADERS = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "same-origin" },
]

// Ảnh trong public/: trình duyệt giữ 7 ngày, sau đó vẫn hiện ngay bản cũ trong lúc hỏi lại. Tên file không đổi theo nội
// dung, nên THAY ẢNH PHẢI ĐỔI TÊN FILE, nếu không khách cũ còn thấy ảnh cũ. Trừ /media (route tự đặt, giữ một năm).
const STATIC_IMAGES = "/:path((?!media/|_next/|admin/).*\\.(?:avif|webp|svg|jpg|jpeg|png))"
const STATIC_IMAGE_HEADERS = [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }]

const nextConfig: NextConfig = {
  // Không gửi `X-Powered-By: Next.js`.
  poweredByHeader: false,
  // Build ra .next/standalone (server.js + đúng các node_modules cần chạy) để đóng
  // Docker image nhỏ (issue #126, ADR-0008). `pnpm start` vẫn dùng được như cũ.
  output: "standalone",
  // Upload ảnh vào Thư viện ảnh (#162) đi qua Server Action: ảnh tối đa 10 MB (lib/admin-kit/media/process.ts)
  // + phần đầu multipart. proxy.ts đọc trước body của mọi request, nên nâng cả giới hạn đó (mặc định 10 MB).
  experimental: {
    serverActions: { bodySizeLimit: "11mb" },
    proxyClientMaxBodySize: "11mb",
  },
  async headers() {
    return [
      { source: "/:path*", headers: SITE_HEADERS },
      { source: STATIC_IMAGES, headers: STATIC_IMAGE_HEADERS },
      // Đứng sau để ghi đè Referrer-Policy chung.
      { source: "/admin/:path*", headers: ADMIN_HEADERS },
    ]
  },
}

export default nextConfig
