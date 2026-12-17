import type { Metadata } from "next"
import Link from "next/link"

import { SitePageShell } from "@/components/site/site-page-shell"
import { SiteProviders } from "./(site)/site-providers"

export const metadata: Metadata = {
  title: "404 — Không tìm thấy trang",
}

// URL không khớp route nào (và notFound() ở trang site) rơi vào đây, ngoài layout của nhóm (site) — nên tự
// bọc context của site để header/footer có dữ liệu.
export default function NotFound() {
  return (
    <SiteProviders>
    <SitePageShell
      headerContent={
        <div className="hero-page-content">
          <div className="mx-auto max-w-2xl">
            <h1 className="hero-page-title">404</h1>
            <p className="hero-page-subtitle">Không tìm thấy trang bạn cần</p>
          </div>
        </div>
      }
    >
      <section className="py-16 text-center">
        <p className="section-sub">
          Có thể đường dẫn đã thay đổi hoặc trang không còn tồn tại. Bạn có thể quay
          về trang chủ hoặc khám phá các khoá học của Việt Tinh Nguyên.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 px-4">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full bg-vtn-secondary px-6 py-3 text-sm font-extrabold text-vtn-ink transition hover:bg-vtn-secondary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-secondary"
          >
            Về trang chủ
          </Link>
          <Link
            href="/khoa-hoc"
            className="inline-flex items-center justify-center rounded-full border border-vtn-primary/20 bg-white px-6 py-3 text-sm font-extrabold text-vtn-primary transition hover:border-vtn-primary/40 hover:bg-vtn-bg"
          >
            Xem khoá học
          </Link>
        </div>
      </section>
    </SitePageShell>
    </SiteProviders>
  )
}
