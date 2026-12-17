import { useEffect, useRef } from "react"

import { PRIVACY_POLICY_PATH } from "@/lib/seo"

// Dòng đồng ý xử lý dữ liệu cá nhân (Luật Bảo vệ dữ liệu cá nhân) dưới nút gửi của mọi form Lead.
// Các form Lead đều nằm trên nền tím → chữ trắng đặc (5.97:1). Không dùng chữ lime trên tím (AGENTS.md).
// Link mở tab mới để khách không mất phần đã điền (popup đóng nếu điều hướng đi).
// Đường dẫn là hằng số (lib/seo.ts, có test khớp slug) — component client không import dữ liệu pháp lý (#125).
export function LeadConsent() {
  return (
    <p className="text-center text-[14px] leading-[1.45] text-white">
      Bằng việc gửi thông tin, bạn đồng ý để Việt Tinh Nguyên liên hệ tư vấn theo{" "}
      <a
        href={PRIVACY_POLICY_PATH}
        target="_blank"
        rel="noopener"
        className="tap-inline font-bold underline underline-offset-2 hover:no-underline focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-secondary"
      >
        Chính sách bảo mật
      </a>
      .
    </p>
  )
}

/**
 * Lúc form (cùng dòng `LeadConsent`) hiện ra với khách — gửi kèm Lead thành `consentShownAt`, DB lưu làm
 * bằng chứng đồng ý (D22, lib/lead-service.ts). Trả hàm đọc giá trị lúc gửi; chưa kịp ghi thì lấy giờ hiện tại.
 */
export function useConsentShownAt(): () => string {
  const shownAt = useRef<string | null>(null)
  useEffect(() => {
    shownAt.current ??= new Date().toISOString()
  }, [])
  return () => shownAt.current ?? new Date().toISOString()
}
