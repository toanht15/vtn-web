# Cloudflare Turnstile cho form Lead và Trợ lý

Turnstile chặn bot gửi Lead giả và đốt quota Gemini qua Trợ lý tư vấn AI (issue #131, `docs/plan/production-plan.md`
§4, §8 mục 3). Nó chạy thêm vào ô bẫy bot (honeypot) và rate-limit theo IP (#130), không thay chúng.

**Không cấu hình khoá thì tắt hẳn**: trình duyệt không tải script Cloudflare, server không kiểm token. Đó là trạng
thái mặc định của `.env.example` và của máy dev. E2E/CI thì **luôn bật** với khoá test (xem dưới).

## Hoạt động thế nào

| Nơi | Client | Server |
|---|---|---|
| 3 form Lead: Popup "Nhận tư vấn ngay", form "Gọi lại cho tôi" (`/khoa-hoc`), form ở Lớp học thực tế | Widget render khi form hiện; bấm gửi thì lấy token gửi kèm trường `turnstileToken`; gửi xong reset để lần sau có token mới | `/api/lead`: sau validate, trước rate-limit. Token thiếu/sai → **403** `challenge-failed`, không ghi Lead; form hiện "Gửi chưa được, vui lòng thử lại." |
| Trợ lý tư vấn AI | Widget render ngay lúc **mở** khung chat; tin đầu tiên gửi kèm token | `/api/chat`: token thiếu/sai → **403** `{ challenge: true }` + câu nhắc gửi lại, không gọi Gemini, không trừ lượt. Qua kiểm → gắn cookie `vtn_chat_pass` |

- **Không đổi bố cục bản dựng v0.3**: widget dùng `appearance: "interaction-only"` — hầu hết khách không thấy gì.
  Chỉ khi Cloudflare cần khách bấm ô kiểm, ô hiện ra ngay dưới nút gửi (trên dòng đồng ý chính sách).
- **Trợ lý kiểm một lần mỗi phiên**: cookie `vtn_chat_pass` là cookie phiên (đóng trình duyệt là mất), HttpOnly,
  `Path=/api/chat`, giá trị `<hết hạn>.<HMAC>` ký bằng khoá dẫn xuất từ `TURNSTILE_SECRET_KEY`, hạn tối đa 12 giờ.
  Client nhớ cờ trong `sessionStorage` để lần mở sau không chạy widget; cookie hết hạn → server trả `challenge`,
  client chạy widget lại.
- **Cloudflare sự cố** (siteverify không trả lời, 5xx): server **cho qua** và log lỗi `[turnstile]` — khách thật
  không bị chặn vì lỗi phía Cloudflare; bot không tự gây ra được trường hợp này.
- Script widget bị chặn (adblock, mạng): form vẫn gửi nhưng không có token → server từ chối → form báo lỗi.
- Khách bấm gửi khi token chưa về rồi rời form (đóng popup, đổi khoá, sang trang khác của site): một widget ngoài form
  xin token và gửi tiếp (#245); cần bấm ô kiểm thì ô hiện ở đầu màn hình. Vẫn không gửi được thì hiện thông báo "Yêu
  cầu tư vấn của bạn chưa gửi được" kèm hotline. Tải lại trang hoặc đóng tab lúc đang gửi thì không cứu được.
- Code: `lib/turnstile.ts` (hàm thuần: cấu hình, siteverify, cookie), `lib/turnstile-server.ts` (nối env +
  request), `components/site/turnstile.tsx` (widget, `useTurnstile`).

## Biến môi trường

Cả hai đọc **lúc chạy** từ `.env` (compose `env_file`) — không phải `NEXT_PUBLIC_*`, không cần build-arg: layout
render theo từng request (ADR-0012) nên server truyền sitekey xuống trình duyệt qua context. Một image dùng chung
cho staging lẫn production (ADR-0008); đổi khoá chỉ cần sửa `.env` rồi `docker compose up -d app`.

| Biến | Ý nghĩa |
|---|---|
| `TURNSTILE_SITE_KEY` | Sitekey (công khai — nằm trong HTML) |
| `TURNSTILE_SECRET_KEY` | Secret (server-only) |

Phải đặt **cả hai**. Chỉ đặt một → Turnstile vẫn tắt và server log lỗi một lần mỗi tiến trình.

### Khoá test chính thức của Cloudflare

Công khai, dùng cho E2E/CI và thử ở máy dev:

| | Sitekey | Secret |
|---|---|---|
| Luôn qua | `1x00000000000000000000AA` | `1x0000000000000000000000000000000AA` |
| Luôn chặn | `2x00000000000000000000AB` | `2x0000000000000000000000000000000AA` |
| Luôn bắt bấm ô kiểm | `3x00000000000000000000FF` | — |

Sitekey test cấp token giả `XXXX.DUMMY.TOKEN.XXXX`; secret test chấp nhận nó, secret thật thì từ chối.

## E2E / CI

`playwright.config.ts` đặt `TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` = khoá test "luôn qua" cho server của test,
bất kể `.env` máy dev — nên E2E luôn chạy nhánh có token như production. Fixture E2E chặn mọi host ngoài site, nên
**script thật ở `challenges.cloudflare.com` không được tải**: `e2e/turnstile.ts` trả một script giả thay cho
`api.js`, cấp token `e2e-turnstile-token-<n>` (token mới sau mỗi reset). `/api/lead` và `/api/chat` luôn được giả lập
trong E2E, nên server không bao giờ gọi siteverify thật; nhánh server được unit test (`lib/turnstile.test.ts`,
`lib/lead-service.test.ts`, `lib/chat-service.test.ts`).

## Bật khoá thật (sau khi có tên miền, #119)

1. Cloudflare dashboard → **Turnstile** → *Add widget*: tên `vtn-web`, hostname = tên miền production và
   `staging.<domain>` (một widget dùng chung, hoặc tạo hai widget nếu muốn tách số liệu), *Widget mode*: **Managed**.
2. Đặt `TURNSTILE_SITE_KEY` và `TURNSTILE_SECRET_KEY` vào `.env` trên từng máy (`/opt/vtn-web/.env`), rồi
   `docker compose up -d app`.
3. Thử: mở popup "Nhận tư vấn ngay", gửi một Lead thử → xuất hiện trong Sheet; DevTools → request `/api/lead` có
   trường `turnstileToken`. Mở Trợ lý, hỏi hai câu: chỉ câu đầu có token, response câu đầu có `Set-Cookie: vtn_chat_pass`.
4. Chính sách bảo mật (`lib/data/legal.ts`) đã nêu Cloudflare Turnstile và cookie `vtn_chat_pass` (#173) — đổi cách
   dùng thì sửa cùng lúc.
