# Theo dõi lỗi bằng Sentry

Lỗi ở server (Server Component, Route Handler, Server Action) và trình duyệt được gửi lên **Sentry** kèm
stack trace, **môi trường** và **commit** (D21 trong `docs/plan/production-plan.md`, issue #132).

**Không có DSN thì tắt hẳn**: server không import SDK, trình duyệt không tải SDK, không gửi gì. Đó là trạng thái
mặc định của `.env.example`, của CI và của E2E (`e2e/monitoring.spec.ts` kiểm điều này trên bản build).

## Bật lên

1. Tạo project Sentry loại **Next.js** (gói free). Lấy DSN ở *Project Settings → Client Keys*. DSN không phải
   secret (nó nằm trong JS gửi cho trình duyệt), nhưng đừng đặt tuỳ tiện ở môi trường dev để khỏi tốn quota.
2. Đặt biến (xem `.env.example`):

| Biến | Đọc lúc | Ý nghĩa |
|---|---|---|
| `NEXT_PUBLIC_SENTRY_DSN` | **build** | DSN cho trình duyệt; server cũng dùng nếu không có `SENTRY_DSN` |
| `NEXT_PUBLIC_SENTRY_RELEASE` | **build** | Commit của bản build (vd `$GITHUB_SHA`) — gắn vào mọi lỗi client lẫn server |
| `SENTRY_DSN` | chạy | Tuỳ chọn: DSN riêng cho server |
| `SENTRY_RELEASE` | chạy | Tuỳ chọn: ghi đè commit phía server |
| `SENTRY_ENVIRONMENT` | chạy | Tuỳ chọn: tên môi trường phía server (mặc định `production`/`development` theo `NODE_ENV`) |

Phía trình duyệt, môi trường suy ra từ hostname lúc chạy: `staging.<domain>` → `staging`, `localhost` →
`development`, còn lại → `production`. Nhờ vậy **một image** chạy được cả staging lẫn production.

> **Việc còn lại khi có DSN (#119):** Next gắn `NEXT_PUBLIC_*` vào JS lúc build, nên bước build image phải nhận
> `NEXT_PUBLIC_SENTRY_DSN` và `NEXT_PUBLIC_SENTRY_RELEASE` (vd `ARG` trong `Dockerfile` + `build-args` trong workflow
> build image, release = `${{ github.sha }}`). PR này không sửa Dockerfile/workflow. Source map chưa upload:
> stack trace phía client là code đã minify (vẫn có tên file chunk, dòng, cột).

## Dữ liệu cá nhân không rời hệ thống

Lead (họ tên, SĐT, email) và nội dung chat là dữ liệu cá nhân. Hai lớp chặn:

1. **SDK không thu** (`SENTRY_DATA_COLLECTION` trong `lib/sentry-config.ts`): không body request/response, không
   cookie, không thông tin người dùng/IP, không query string, không biến cục bộ; header chỉ giữ `accept`,
   `accept-language`, `content-type`, `content-length`, `user-agent`, `referer`. Trình duyệt không ghi
   breadcrumb console, không tracing, không session replay.
2. **Lọc trước khi gửi** (`scrubEvent` trong `lib/sentry-scrub.ts`, là `beforeSend` ở cả hai phía): bỏ `user`,
   body, cookie; object có dáng Lead/tin nhắn chat bị thay cả object; khoá nhạy cảm (`phone`, `email`, `name`,
   `messages`, `text`, `body`, `cookie`, `authorization`…) bị thay giá trị; mọi chuỗi còn lại bị che email và SĐT
   (`[email]`, `[phone]`). Có test trong `lib/sentry-scrub.test.ts`.

Giới hạn còn lại: họ tên nằm lẫn trong một chuỗi tự do (vd message lỗi tự viết) thì không nhận ra được — đừng
đưa dữ liệu người dùng vào message lỗi.

## Chính sách bảo mật

Bật Sentry là thêm một **bên xử lý dữ liệu** (Functional Software, Inc., máy chủ ngoài Việt Nam). Trước khi đặt
DSN ở production, mục "Nơi lưu và bên cùng xử lý" của Chính sách bảo mật (`lib/data/legal.ts`) phải được
VTN/pháp chế cập nhật (giai đoạn 4 của plan). PR #132 chỉ để lại ghi chú, không sửa nội dung pháp lý.

## Kiểm thử thủ công khi có DSN

Đã kiểm với một collector cục bộ thay cho Sentry (DSN `http://public@127.0.0.1:9999/1`): lỗi trang server,
lỗi Route Handler `POST` có body Lead + cookie, lỗi `window.onerror` và lỗi render (global-error) đều tới nơi
với `environment` + `release`, không còn SĐT/email/họ tên/cookie/IP/body. Khi có DSN thật, lặp lại trên staging
và xem trên Sentry: *Issues* có lỗi, tag `environment` và `release` đúng commit.
