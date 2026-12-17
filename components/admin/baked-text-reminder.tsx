import { Info } from "lucide-react"

/** Nhắc chữ in sẵn trong ảnh banner phải khớp alt (và h1 ẩn) — CONTEXT.md → Headbanner, AGENTS.md (#168). */
export function BakedTextReminder({ hiddenTitle }: { hiddenTitle: boolean }) {
  return (
    <div role="note" className="flex gap-3 rounded-lg border border-vtn-primary/30 bg-vtn-primary/5 p-4 text-sm text-vtn-ink">
      <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-vtn-primary" />
      <p>
        <strong>Chữ in trong ảnh phải khớp alt{hiddenTitle ? " và tiêu đề ẩn (h1)" : ""}.</strong> Ảnh banner có chữ nằm sẵn trong
        ảnh, Google và người khiếm thị không đọc được chữ đó: họ chỉ đọc mô tả (alt){hiddenTitle ? " và h1" : ""}. Đổi ảnh có chữ
        khác thì sửa luôn các ô này.
      </p>
    </div>
  )
}
