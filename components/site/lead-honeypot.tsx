import { LEAD_HONEYPOT } from "@/lib/lead"

// Ô bẫy bot (honeypot) của mọi form Lead — báo cáo review P0-3; server xử lý ở lib/lead-service.
// Khách thật không gặp ô này:
// - không thấy: thu về 1px và cắt hết (không dùng display:none vì nhiều bot bỏ qua ô bị ẩn kiểu đó);
// - screen reader không đọc: aria-hidden;
// - không nhận focus khi bấm Tab hay nút ‹ › trên bàn phím điện thoại: inert + tabIndex -1;
// - trình duyệt không tự điền: autoComplete off.
// Bot điền mọi ô → /api/lead trả thành công giả, không ghi.
// Đặt làm phần tử ĐẦU của form: nằm ngoài luồng (absolute) nên không xê dịch khoảng cách `space-y-*`
// (Tailwind v4 cộng margin dưới cho mọi phần tử trừ phần tử cuối).
export function LeadHoneypot() {
  return (
    <div
      aria-hidden="true"
      inert
      className="pointer-events-none absolute -m-px h-px w-px overflow-hidden whitespace-nowrap [clip-path:inset(50%)]"
    >
      <label>
        Website
        <input type="text" name={LEAD_HONEYPOT} tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  )
}
