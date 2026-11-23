import { Container } from "@/components/site/container"
import { Markdown } from "@/components/site/markdown"
import { SitePageShell } from "@/components/site/site-page-shell"
import type { LegalDocument } from "@/lib/types"

// Trang văn bản pháp lý (Chính sách bảo mật, Điều khoản sử dụng) — mở từ footer và từ dòng đồng ý dưới form Lead.
// Không có Headbanner/Ô tìm kiếm: người vào đây cần đọc văn bản, không cần banner.

function formatDate(iso: string) {
  const [year, month, day] = iso.split("-")
  return `${day}/${month}/${year}`
}

export function LegalPage({ doc }: { doc: LegalDocument }) {
  return (
    <SitePageShell>
      <section className="vtn-section-lead">
        <Container className="max-w-[860px]">
          <h1 className="text-[36px] font-bold leading-tight text-vtn-ink max-[860px]:text-[28px]">{doc.title}</h1>
          <p className="mt-3 text-[15px] text-vtn-ink/75">Cập nhật ngày {formatDate(doc.updatedAt)}</p>
          <Markdown source={doc.body} className="post-body mt-8" />
        </Container>
      </section>
    </SitePageShell>
  )
}
