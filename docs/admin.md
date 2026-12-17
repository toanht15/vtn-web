# Trang quản trị — đăng nhập (#155), Nháp / Xuất bản (#161), Người dùng (#160), Xem trước / Lịch sử (#163)

Admin nằm trong cùng app Next.js (plan §5, D4), ở `/admin`. Đăng nhập bằng email + mật khẩu qua
[Better Auth](https://www.better-auth.com/) (D3: không tự viết mật mã/phiên). **Không có trang đăng ký
công khai**: Quản trị viên đầu tiên tạo bằng lệnh CLI, người sau được mời từ Trang quản trị (#160).

Giao diện theo **`docs/admin-ui.md`** (biến thể A). Khung (sidebar 240px, nội dung `neutral-50`) và các
component dùng chung cho màn danh sách / màn sửa / Nháp–Xuất bản có từ #161 — xem
[Màn nhập liệu](#màn-nhập-liệu-nháp--xuất-bản-161) bên dưới. Màn mới dùng lại chúng, không tự dựng lại.

## Code

| Chỗ | Vai trò |
|---|---|
| `app/(site)/` | Site công khai, layout riêng (context, popup) — `app/layout.tsx` chỉ còn `<html>`, font, CSS |
| `app/(admin)/admin/` | Trang quản trị: `dang-nhap/` (mở tự do), `(khung)/` (bắt buộc đăng nhập, `requireAdminUser()`) |
| `proxy.ts` | `/admin*` luôn có `X-Robots-Tag: noindex`; không có cookie phiên → về `/admin/dang-nhap?next=…` |
| `lib/admin-kit/auth/` | Phần chung, không biết gì về VTN: `createAdminAuth`, `createFirstAdmin`, `signInWithPassword`, `safeNextPath` |
| `lib/admin/` | Cấu hình VTN: `auth-config.ts` (bảng, vai trò), `auth.ts` (server-only: `getAuth`, `getAdminUser`, `requireAdminUser`), `roles.ts`, `nav.ts`, `session-actions.ts` (Server Action đăng nhập/đăng xuất) |
| `components/admin/` | UI của admin (shadcn/ui): khung, badge, màn danh sách, `EntityEditor`, form từng loại mục |
| `lib/admin-kit/publishing/`, `lib/admin-kit/ui/` | Cơ chế Nháp / Xuất bản và UI chung không biết gì về VTN (#161) |
| `lib/admin/entities/` | Cấu hình từng loại mục: schema zod (form + Xuất bản), đọc/ghi bảng typed, cache tag |
| `lib/admin-kit/email/` | Lớp gửi email chung (#160): `createMailer(env)` → `send({ to, subject, text, html })`; `renderEmail` (khung thư) |
| `lib/admin-kit/auth/password-tokens.ts`, `permissions.ts` | Link đặt mật khẩu dùng một lần (mời + quên mật khẩu); bảng quyền theo vai trò |
| `lib/admin/users.ts`, `user-actions.ts`, `password-actions.ts` | Màn Người dùng (mời, vai trò, khoá) và Quên / Đặt mật khẩu |
| `lib/admin/permissions.ts` | Quyền của VTN: `content.edit`, `users.manage`, `legal.edit` |
| `lib/db/schema.ts` | Bảng `users` (+ `role`: `admin` = Quản trị viên, `editor` = Biên tập viên — mặc định O5), `sessions`, `accounts`, `verifications` — migration `0003_auth` |

Kiểm tra phiên có hai lớp: proxy chỉ xem có cookie (lọc sớm, không đọc DB); layout `(khung)` đọc phiên thật
trong DB. **Server Action của từng màn phải tự gọi `requireAdminUser()`** — layout không chặn được action.

App không mở route `/api/auth/*`: mọi thao tác gọi `getAuth().api.*` từ server. Đăng nhập bị rate-limit
theo IP bằng bảng `rate_limits` (scope `sign-in`, mặc định 10 lần / 15 phút, `SIGN_IN_RATE_LIMIT_*`).
Sai mật khẩu hay email không tồn tại đều báo cùng một câu.

## Người dùng, email, phân quyền (#160)

**Email** (`lib/admin-kit/email`, app lấy qua `getMailer()` ở `lib/admin/mailer.ts`): theo env lúc chạy —
`RESEND_API_KEY` → Resend; không thì `SMTP_HOST` → SMTP; không có gì → chỉ ghi log (dev in cả thư; production
chỉ cảnh báo). Máy dev: Mailpit trong `compose.dev.yaml` (`up -d db mailpit`, `SMTP_HOST=localhost`,
`SMTP_PORT=1025`, xem thư ở http://localhost:8025). Mẫu thư tiếng Việt: `lib/admin/emails.ts`. Link trong thư
trỏ về `BETTER_AUTH_URL` (không lấy từ header Host). Việc khác cần gửi thư (vd #170) dùng lại
`getMailer().send(...)` + `renderEmail`.

**Mời** (`/admin/nguoi-dung/moi`, chỉ Quản trị viên): tạo tài khoản chưa có mật khẩu + gửi link
`/admin/dat-mat-khau?token=…&loai=moi`, hạn 7 ngày. **Quên mật khẩu** (`/admin/quen-mat-khau`, rate-limit
`password-reset` 5 lần / giờ / IP): Better Auth phát link hạn 1 giờ; câu trả lời giống nhau dù email có tài
khoản hay không; tài khoản bị khoá không nhận thư. Cả hai là dòng `reset-password:<mã>` trong `verifications`,
**lưu băm** (`storeIdentifier: "hashed"`); đặt mật khẩu xong thì mã bị xoá (dùng một lần) và mọi phiên cũ bị
huỷ. Gửi lại lời mời làm link cũ hết dùng được.

**Màn Người dùng** (`/admin/nguoi-dung`): danh sách (Đang hoạt động / Chờ đặt mật khẩu / Đã khoá), đổi vai
trò, khoá / mở khoá; mọi thay đổi ghi `audit_log` (`entity_type = "user"`, action `invite`, `invite-resend`,
`role-change`, `lock`, `unlock`). Khoá = `users.locked_at` (migration `0006_users_locked`) + xoá mọi phiên và
link còn hạn; Better Auth từ chối tạo phiên cho người bị khoá (`databaseHooks.session.create.before`), đúng mật
khẩu thì báo "Tài khoản đã bị khoá". Không tự khoá / tự đổi vai trò; không khoá hay hạ vai trò Quản trị viên
**cuối cùng còn dùng được** (chưa khoá, đã đặt mật khẩu) — kiểm trong transaction có advisory lock.

**Phân quyền**: thêm quyền vào `PERMISSIONS` (`lib/admin/permissions.ts`), rồi `permission` trong `ADMIN_NAV`
(ẩn khu) và `await requirePermission("…")` ở layout/trang **và** đầu mỗi Server Action. Thiếu quyền → về Tổng
quan kèm `?khong-du-quyen=1`.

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

## Màn nhập liệu: Nháp / Xuất bản (#161)

Cơ chế plan §7.2, giao diện `docs/admin-ui.md` §2–§7. Áp dụng đầu tiên cho **Danh mục** (`/admin/danh-muc`) và
**Trường** (`/admin/truong`); các màn sau (#162 Khoá học, #163 Lịch sử/Xem trước, #164…) dùng lại nguyên khối.

### Luồng

- **Lưu nháp** → `drafts` (validate nhẹ bằng `draftSchema`: đúng kiểu, không quá dài, cho phép thiếu trường).
  Nháp trùng khớp bản trên site thì bị xoá (mục về "Khớp với bản trên site"). Site không đổi.
- **Xuất bản** → một transaction: kiểm mốc phiên bản → `publishSchema` (zod đầy đủ) → `checkPublish` → ghi
  bảng typed → `revisions` → xoá nháp → `audit_log`. Lỗi ở bất kỳ bước nào (kể cả ràng buộc DB như trùng
  đường dẫn) → rollback, trả lỗi theo trường. Sau khi commit, Server Action gọi `updateTag()` với tag của
  loại mục (`lib/content-tags.ts`): request kế tiếp của site đọc lại DB ngay. Xuất bản gửi luôn giá trị
  đang trên form, nên "còn thay đổi chưa lưu thì Xuất bản lưu luôn".
- **Xoá** (Vùng nguy hiểm) → `usages()` khác rỗng thì từ chối và liệt kê nơi đang dùng (kèm link); không thì
  xoá bản đang chạy + nháp, ghi nhật ký. Mục chưa từng xuất bản: chỉ xoá nháp.
- **Hai người cùng sửa:** client giữ mốc `{ draftVersion, revisionId }`. Lưu / Xuất bản / Xoá với mốc cũ →
  `conflict` (ai, lúc nào) → hộp "… vừa lưu bản mới hơn lúc HH:MM". Mọi thao tác trên một mục chạy lần
  lượt nhờ `pg_advisory_xact_lock` theo (loại, id).
- **Đường dẫn (slug)** sửa được tới lần Xuất bản đầu, sau đó khoá (`checkPublish`) — slug là ID công khai.

### Các mảnh

| Mảnh | Chỗ | Ghi chú |
|---|---|---|
| Luồng `saveDraft` / `publish` / `restore` / `remove` | `lib/admin-kit/publishing/workflow.ts` | Không phụ thuộc ORM/Next; test trong bộ nhớ: `workflow.test.ts` |
| Kiểu `EntityDefinition`, `PublishingStore` | `lib/admin-kit/publishing/types.ts` | Một loại mục = một `EntityDefinition` |
| Hook form `useDraftForm` | `lib/admin-kit/publishing/use-draft-form.ts` | Giá trị đang sửa, 4 câu trạng thái, lỗi theo trường, gọi action |
| `ActionBar`, `PublishDialog`, `PreviewDialog`, `ConflictDialog`, `HistoryList`, `LeaveGuard`, `FormTabs` | `lib/admin-kit/ui/` | Câu chữ ở `lib/admin-kit/publishing/messages.ts` |
| Store Drizzle (drafts / revisions / audit_log) | `lib/admin/publishing-store.ts` | |
| Server Action `saveDraftAction` / `publishAction` / `restoreAction` / `deleteAction` | `lib/admin/publishing-actions.ts` | Tự `requireAdminUser()`, `updateTag` sau khi commit |
| Đăng ký loại mục + cache tag | `lib/admin/entities/index.ts` | |
| Trạng thái trang sửa / dòng danh sách | `lib/admin/edit-state.ts` (`loadEditState`, `listRows`) | |
| Badge, tab trạng thái + ô tìm, bảng | `components/admin/status-badge.tsx`, `list-page.tsx` | `lib/admin/status.ts` (nhãn, `filterList`) |
| Trang sửa chung | `components/admin/entity-editor.tsx` | Breadcrumb, badge, tab, thanh hành động, các hộp, Vùng nguy hiểm |
| Ô form | `components/admin/form-field.tsx` (`Field`, `CheckboxField`, `FormCard`), `slug-field.tsx` | |

### Thêm một loại mục (vd Khoá học, #162)

1. **Schema dùng chung** `lib/admin/entities/<muc>-schema.ts` (import được ở client): kiểu dữ liệu form
   (object phẳng, cùng hình dạng đọc ra từ bảng typed), `EMPTY_…`, `…DraftSchema`, `…PublishSchema`, nhãn
   trường `…_FIELDS`. Trường dùng chung ở `entities/fields.ts` (`slugText`, `multilineText`, `requiredText`).
2. **Đọc/ghi DB** `lib/admin/entities/<muc>.ts`: `EntityDefinition` (`readPublished`, `writePublished`,
   `checkPublish`, `dbErrorToFields` qua `constraintErrors({ tên_ràng_buộc: { trường: "câu" } })`, `usages`,
   `deletePublished`) và hàm đọc cho màn danh sách. Test các dữ liệu seed qua được `publishSchema`.
3. Thêm một dòng vào `ENTITIES` (`lib/admin/entities/index.ts`) kèm cache tag cần làm mới.
4. **Form** `components/admin/<muc>-form.tsx` (client): `<EntityEditor type=… state=… isNew=… empty=…
   publishSchema=… fieldLabels=… section=… title=… untitled=… danger=… tabs={(form) => [...]}/>`. Mỗi tab
   khai `fields` để tab có lỗi được đánh dấu đỏ và Xuất bản lỗi tự chuyển tới tab đó. Khai `preview` (trang của
   site để Xem trước, hoặc lý do không có — xem [Xem trước](#xem-trước)); tab Lịch sử có sẵn.
5. **Route** `app/(admin)/admin/(khung)/<khu>/{page.tsx,[id]/page.tsx,moi/page.tsx}` theo mẫu
   `danh-muc/`: danh sách dùng `listRows` + `filterList` + `ListHeader` / `StatusTabs` / `ListTable`; trang sửa
   dùng `loadEditState`; `moi` cấp `randomUUID()`. Thêm đường dẫn vào `ADMIN_SECTIONS` và mục sidebar vào
   `ADMIN_NAV` đúng thứ tự plan §7.1 (`roles` nếu khu bị giới hạn vai trò).
6. E2E theo mẫu `e2e/admin-publishing.spec.ts` (trả dữ liệu về như cũ ở cuối test). Helper `openAdmin`,
   `publishConfirmed` ở `e2e/helpers.ts`.
7. Xem trước trên site: [Thêm Xem trước cho một loại mục mới](#thêm-xem-trước-cho-một-loại-mục-mới-vd-khoá-học-164-bài-viết-166).

Trạng thái riêng (Ngừng tuyển, Gỡ xuống) đã có nhãn ở `lib/admin/status.ts` / `StatusBadge`; thêm tab lọc
bằng prop `filters` của `StatusTabs`.

## Xem trước, Lịch sử, Khôi phục (#163)

Plan §7.2, giao diện `docs/admin-ui.md` §4–§5. Loại mục dùng `EntityEditor` có sẵn cả ba; loại mục mới chỉ cần
khai báo (mục "Thêm một loại mục" ở trên, bước 4 và 7).

### Xem trước

- Nút **Xem trước** mở tab mới tới `/admin/xem-truoc?duong-dan=<trang của site>`
  (`app/(admin)/admin/xem-truoc/route.ts`). Route đọc phiên thật trong DB (`getAdminUser()`): chưa đăng nhập →
  trang đăng nhập (proxy.ts đã lọc khi không có cookie; cookie giả cũng bị chặn ở đây). Có phiên → bật Next
  `draftMode` rồi chuyển tới trang đó. Còn thay đổi chưa lưu → hộp "Lưu nháp trước khi xem trước?".
- Khi `draftMode` bật, `cachedRead` (`lib/content.ts`) **không đọc, không ghi Data Cache**: đọc thẳng DB, đọc
  mọi nháp (`lib/db/read-drafts.ts`, một lần mỗi request), rồi chồng nháp lên bản đang chạy ở mức dòng bảng typed
  (`overlayRows`, `lib/db/draft-overlay.ts`) trước khi đổi sang hình dạng của site. Trang render bằng đúng code
  thường. Test: `lib/content.test.ts` (cache không nhiễm nháp), `lib/db/draft-overlay.test.ts`, E2E
  `e2e/admin-preview-history.spec.ts`.
- Bản xem trước hiện **mọi nháp đang lưu** (của mọi người), không riêng mục đang sửa — giống site sẽ ra sao nếu
  Xuất bản hết. Nháp chưa đủ để hiện (mục mới chưa có tên / đường dẫn, đường dẫn trùng) thì bỏ qua.
- Site hiện thanh "Đang xem bản nháp · Thoát" (`components/site/preview-bar.tsx`). **Thoát** →
  `/xem-truoc/thoat` (ở site, không cần đăng nhập) tắt `draftMode`. **Đăng xuất** cũng tắt `draftMode`.
- Cookie `draftMode` (`__prerender_bypass`) là cookie phiên của trình duyệt, giá trị bí mật sinh lúc build;
  khách không tự bật được. Site không đọc phiên admin (ranh giới import), nên trên máy dùng chung hãy Thoát
  hoặc Đăng xuất sau khi xem.
- **Trang để xem trước** khai ở form: `preview={{ path: (values) => "/khoa-hoc" }}`. Danh mục → `/khoa-hoc`.
  **Trường chưa hiện trên trang nào của site** (chỉ vào tri thức của Trợ lý tư vấn AI), nên form Trường khai
  `preview={{ unavailable: "lý do" }}`: nút mờ kèm lời giải thích; Lịch sử và Khôi phục vẫn có.

### Lịch sử và Khôi phục

- `EntityEditor` tự thêm tab **Lịch sử** cuối cùng (`lib/admin-kit/ui/history-list.tsx`): mỗi lần Xuất bản
  một dòng — người · lúc · các trường đổi (nhãn từ `fieldLabels`) — tối đa 50 dòng mới nhất (`loadHistory`,
  `lib/admin/edit-state.ts`). Dòng đang trên site có nhãn "Đang trên site". Mục seed chưa Xuất bản qua Trang
  quản trị lần nào thì Lịch sử trống.
- **Khôi phục** (hộp xác nhận) → `restoreAction` → `restore()` (`lib/admin-kit/publishing/workflow.ts`): kiểm
  mốc phiên bản như Lưu nháp, lấy ảnh chụp của revision (trường thiếu trong ảnh chụp cũ lấy từ bản đang
  chạy), lưu thành **nháp**, ghi nhật ký `restore`. Site không đổi; phải bấm Xuất bản. Khôi phục đúng bản đang
  trên site = bỏ nháp ("Khớp với bản trên site").
- Xuất bản xong, trang gọi `router.refresh()` để Lịch sử có dòng mới (form giữ nguyên giá trị).

### Thêm Xem trước cho một loại mục mới (vd Khoá học #164, Bài viết #166)

1. Ở `lib/db/` (site import được, admin dùng lại): tên loại mục + hàm đổi dữ liệu form → cột bảng typed
   (`categoryColumns` trong `lib/db/catalog-entities.ts`) và một `RowOverlay` (`toRow(data, current)`; trả `null`
   khi nháp chưa đủ để hiện). `writePublished` của `EntityDefinition` dùng lại đúng hàm đổi cột đó.
2. Trong hàm đọc của phần nội dung (`lib/db/read-content.ts`), nhận `drafts` và gọi
   `overlayRows(rows, drafts, overlay)` trên dòng bảng typed trước khi đổi hình dạng. `cachedRead` đã truyền
   `drafts` khi xem trước — không cần sửa `lib/content.ts`.
3. Form khai `preview={{ path: (values) => coursePath(values.slug) }}` (hoặc `unavailable`).
4. Loại mục có danh sách con (Đợt của Khoá học) thì `RowOverlay` của bảng con cũng đọc từ cùng nháp; test
   bằng `pnpm test:db` như `lib/admin/publishing.db.test.ts` → "Xem trước".

## Chưa làm

- `LeaveGuard` bắt click link và form `data-leave-guard` (Đăng xuất) + `beforeunload`; nút Back của trình
  duyệt chưa chặn được (App Router chưa có API).
- Đổi thứ tự Danh mục / Trường (kéo thả `position`): mục mới đứng cuối.
- Trường (University) hiện chưa hiện trên trang nào của site — chỉ vào tri thức của Trợ lý tư vấn AI — nên
  E2E kiểm "site đổi ngay" bằng thanh danh mục `/khoa-hoc` (Danh mục); Trường được kiểm ở DB (`pnpm test:db`).
