import type { Metadata } from "next"

// Metadata dùng chung cho mọi trang. Next gộp metadata theo kiểu "nông": trang con khai báo `openGraph`
// là thay CẢ object của layout (mất siteName, locale…) — nên mọi trang đi qua hàm này thay vì tự viết.

export const SITE_NAME = "Việt Tinh Nguyên"

/** Đường dẫn Chính sách bảo mật cho component client (dòng đồng ý dưới form Lead) — test giữ nó khớp `privacyPolicy.slug`. */
export const PRIVACY_POLICY_PATH = "/chinh-sach-bao-mat"
export const SITE_DESCRIPTION =
  "Tư vấn tuyển sinh các khoá bồi dưỡng, cấp chứng chỉ nghiệp vụ ngắn hạn cùng các trường đại học, học viện uy tín."

/** Ảnh chia sẻ mặc định 1200×630 — cắt giữa Headbanner trang chủ (chữ đã bake trong ảnh). */
export const DEFAULT_OG_IMAGE = {
  url: "/og-image.jpg",
  width: 1200,
  height: 630,
  alt: "Việt Tinh Nguyên — Kết nối học tập, đồng hành phát triển nghề nghiệp",
}

type PageMetaInput = {
  /** Tiêu đề trang (layout tự thêm " | Việt Tinh Nguyên"). Bỏ trống = trang chủ. */
  title?: string
  description: string
  /** Đường dẫn bắt đầu bằng "/", dùng làm canonical và og:url. */
  path: string
  /** Ảnh chia sẻ riêng; bỏ trống = DEFAULT_OG_IMAGE. */
  image?: string
  type?: "website" | "article"
  /** Bài viết: ngày đăng ISO. */
  publishedTime?: string
}

export function pageMetadata({ title, description, path, image, type = "website", publishedTime }: PageMetaInput): Metadata {
  const ogTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} – Đào tạo chứng chỉ nghiệp vụ`
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      siteName: SITE_NAME,
      locale: "vi_VN",
      url: path,
      title: ogTitle,
      description,
      images: [image ?? DEFAULT_OG_IMAGE],
      ...(publishedTime ? { publishedTime } : {}),
    },
  }
}
