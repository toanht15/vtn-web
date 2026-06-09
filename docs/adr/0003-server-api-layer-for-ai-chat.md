# Thêm lớp API server cho Trợ lý tư vấn AI

Site vốn thuần tĩnh, render từ `lib/site-data`, và AGENTS.md ghi rõ "no CMS or API layer". Để **Trợ lý tư vấn AI** (chat modal) gọi được model mà không lộ API key ra browser, ta thêm **một** Next.js Route Handler `app/api/chat/route.ts` giữ key ở server và proxy sang model. Route được thiết kế **provider-agnostic** (hiện dùng Google Gemini free tier, có thể đổi nhà cung cấp sau).

## Considered Options

- **Gọi model thẳng từ client bằng key dán tay** — nhanh để demo nhưng lộ key, không bao giờ dùng được production.
- **Mock AI tĩnh (keyword matching)** — không cần key, không tốn tiền, nhưng không phải AI thật như yêu cầu.
- **Route Handler server-side (đã chọn)** — chuẩn, tối thiểu, giữ phần còn lại của site tĩnh.

## Consequences

- Deploy target không còn là static export thuần: cần server runtime (Vercel / Node). Đây là khác biệt có chủ đích so với ADR-0001/0002 (vốn giữ site tĩnh, không route riêng).
- Chỉ endpoint `/api/chat` là động; mọi trang khác vẫn tĩnh.
- Cần env var `GEMINI_API_KEY` (server-only, không prefix `NEXT_PUBLIC_`).
