# Trang quản trị — đăng nhập (#155)

Admin nằm trong cùng app Next.js (plan §5, D4), ở `/admin`. Đăng nhập bằng email + mật khẩu qua
[Better Auth](https://www.better-auth.com/) (D3: không tự viết mật mã/phiên). **Không có trang đăng ký
công khai**: Quản trị viên đầu tiên tạo bằng lệnh CLI, người sau được mời từ Trang quản trị (#160).

Giao diện hiện chỉ là khung tối giản (trang đăng nhập, sidebar, trang Tổng quan trống) — **tạm, chờ
`docs/admin-ui.md`** (prototype UI/UX admin). Đừng dựng component dùng chung cho form/bảng/Nháp–Xuất bản trước khi có tài liệu đó.

## Code

| Chỗ | Vai trò |
|---|---|
| `app/(site)/` | Site công khai, layout riêng (context, popup) — `app/layout.tsx` chỉ còn `<html>`, font, CSS |
| `app/(admin)/admin/` | Trang quản trị: `dang-nhap/` (mở tự do), `(khung)/` (bắt buộc đăng nhập, `requireAdminUser()`) |
| `proxy.ts` | `/admin*` luôn có `X-Robots-Tag: noindex`; không có cookie phiên → về `/admin/dang-nhap?next=…` |
| `lib/admin-kit/auth/` | Phần chung, không biết gì về VTN: `createAdminAuth`, `createFirstAdmin`, `signInWithPassword`, `safeNextPath` |
| `lib/admin/` | Cấu hình VTN: `auth-config.ts` (bảng, vai trò), `auth.ts` (server-only: `getAuth`, `getAdminUser`, `requireAdminUser`), `roles.ts`, `nav.ts`, `session-actions.ts` (Server Action đăng nhập/đăng xuất) |
| `components/admin/` | UI của admin (shadcn/ui) |
| `lib/db/schema.ts` | Bảng `users` (+ `role`: `admin` = Quản trị viên, `editor` = Biên tập viên — mặc định O5), `sessions`, `accounts`, `verifications` — migration `0003_auth` |

Kiểm tra phiên có hai lớp: proxy chỉ xem có cookie (lọc sớm, không đọc DB); layout `(khung)` đọc phiên thật
trong DB. **Server Action của từng màn phải tự gọi `requireAdminUser()`** — layout không chặn được action.

App không mở route `/api/auth/*`: mọi thao tác gọi `getAuth().api.*` từ server. Đăng nhập bị rate-limit
theo IP bằng bảng `rate_limits` (scope `sign-in`, mặc định 10 lần / 15 phút, `SIGN_IN_RATE_LIMIT_*`).
Sai mật khẩu hay email không tồn tại đều báo cùng một câu.

## Ranh giới import (ESLint `vtn-boundaries/import-boundaries`)

- Site (mọi file ngoài `app/(admin)`, `app/api/auth`, `components/admin`, `lib/admin`, `lib/admin-kit`) không import khu admin. Ngoại lệ: `proxy.ts`, `e2e/`.
- `lib/admin-kit` chỉ import package npm, chính nó, `components/ui/*`, `lib/utils`.
- Test: `lib/import-boundaries.test.ts` lint code ảo bằng đúng `eslint.config.mjs`.

## Biến môi trường

- `BETTER_AUTH_SECRET` — bắt buộc ở staging/production (`openssl rand -hex 32`), mỗi môi trường một giá trị.
- `BETTER_AUTH_URL` — URL trình duyệt mở app. `http://…` → cookie không có cờ Secure (máy dev); không đặt → Secure khi `NODE_ENV=production`.

## Tạo Quản trị viên đầu tiên

```bash
pnpm admin:create --email ban@example.com --name "Tên hiển thị"
```

Mật khẩu (≥ 10 ký tự) lấy từ `ADMIN_PASSWORD`, không có thì hỏi trên terminal (không hiện ký tự). Chạy lại
với email đã có → không làm gì. `APP_ENV=production` mà DB đã có người dùng → từ chối (người thứ hai trở đi
phải được mời). Trong image Docker:

```bash
docker compose run --rm -it migrate node db/create-admin.mjs --email ban@example.com --name "Tên hiển thị"
```

E2E tự tạo tài khoản `e2e-admin@vtn.test` trên DB của server test (`e2e/global-setup.ts`).
