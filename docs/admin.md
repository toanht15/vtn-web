# Trang quản trị — đăng nhập (#155), Nháp / Xuất bản (#161), Người dùng (#160), Xem trước / Lịch sử (#163), Thư viện ảnh (#162), Banner (#168), Lead (#171), Khoá học + trình soạn Markdown (#164), Bài viết (#166), Đổi đường dẫn (#165), Lớp học thực tế (#167), Tổng quan + Nhật ký hoạt động (#172), Cài đặt site + Pháp lý (#169)

Admin nằm trong cùng app Next.js (plan §5, D4), ở `/admin`. Đăng nhập bằng email + mật khẩu qua
[Better Auth](https://www.better-auth.com/) (D3: không tự viết mật mã/phiên). **Không có trang đăng ký
công khai**: Quản trị viên đầu tiên tạo bằng lệnh CLI, người sau được mời từ Trang quản trị (#160).

Giao diện theo **`docs/admin-ui.md`** (Mẫu D, bốn theme, màu chỉ qua class `ad-*`). Khung và các
component dùng chung cho màn danh sách / màn sửa / Nháp–Xuất bản có từ #161 — xem
[Màn nhập liệu](#màn-nhập-liệu-nháp--xuất-bản-161) bên dưới. Màn mới dùng lại chúng, không tự dựng lại.

## Code

| Chỗ | Vai trò |
|---|---|
| `app/(site)/` | Site công khai, layout riêng (context, popup) — `app/layout.tsx` chỉ còn `<html>`, font, CSS |
| `app/(admin)/admin/` | Trang quản trị: `dang-nhap/` (mở tự do), `(khung)/` (bắt buộc đăng nhập, `requireAdminUser()`) |
| `proxy.ts` | `/admin*` luôn có `X-Robots-Tag: noindex`; không có cookie phiên → về `/admin/dang-nhap?next=…`; có cookie → ghi đường dẫn đang mở vào header nội bộ `x-vtn-admin-path` |
| `lib/admin-kit/auth/` | Phần chung, không biết gì về VTN: `createAdminAuth`, `createFirstAdmin`, `signInWithPassword`, `safeNextPath` |
| `lib/admin/` | Cấu hình VTN: `auth-config.ts` (bảng, vai trò), `auth.ts` (server-only: `getAuth`, `getAdminUser`, `requireAdminUser`), `roles.ts`, `nav.ts`, `session-actions.ts` (Server Action đăng nhập/đăng xuất) |
| `components/admin/` | UI của admin (component nền ở `lib/admin-kit/ui`): khung, trạng thái, màn danh sách, `EntityEditor`, form từng loại mục |
| `lib/admin-kit/publishing/`, `lib/admin-kit/ui/` | Cơ chế Nháp / Xuất bản và UI chung không biết gì về VTN (#161) |
| `lib/admin/entities/` | Cấu hình từng loại mục: schema zod (form + Xuất bản), đọc/ghi bảng typed, cache tag |
| `lib/admin-kit/email/` | Lớp gửi email chung (#160): `createMailer(env)` → `send({ to, subject, text, html })`; `renderEmail` (khung thư) |
| `lib/admin-kit/auth/password-tokens.ts`, `permissions.ts` | Link đặt mật khẩu dùng một lần (mời + quên mật khẩu); bảng quyền theo vai trò |
| `lib/admin/users.ts`, `user-actions.ts`, `password-actions.ts` | Màn Người dùng (mời, vai trò, khoá) và Quên / Đặt mật khẩu |
| `lib/admin/permissions.ts` | Quyền của VTN: `content.edit`, `users.manage`, `legal.edit`, `leads.manage`, `audit.view` |
| `lib/db/schema.ts` | Bảng `users` (+ `role`: `admin` = Quản trị viên, `editor` = Biên tập viên — mặc định O5), `sessions`, `accounts`, `verifications` — migration `0003_auth` |

Kiểm tra phiên có hai lớp: proxy chỉ xem có cookie (lọc sớm, không đọc DB); layout `(khung)` đọc phiên thật
trong DB. **Server Action của từng màn phải tự gọi `requireAdminUser()`** — layout không chặn được action.
Phiên hết hạn (còn cookie): `requireAdminUser()` / `requirePermission()` tự lấy `?next=` từ header proxy ghi (#231),
nơi gọi không phải truyền đường dẫn. `safeNextPath` vẫn chặn `next` trỏ ra ngoài `/admin`.

App không mở route `/api/auth/*`: mọi thao tác gọi `getAuth().api.*` từ server. Đăng nhập bị rate-limit
theo IP bằng bảng `rate_limits` (scope `sign-in`, mặc định 10 lần / 15 phút, `SIGN_IN_RATE_LIMIT_*`).
Sai mật khẩu hay email không tồn tại đều báo cùng một câu.

## Header bảo mật (#224)

Khai báo ở `next.config.ts` (`headers()`, `poweredByHeader: false`), nằm trong image nên local, staging và
production giống nhau. Test: `e2e/security-headers.spec.ts`.

| Phạm vi | Header |
|---|---|
| Mọi response | `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`; không có `X-Powered-By` |
| `/admin*` | Thêm `Content-Security-Policy: frame-ancestors 'none'`, `X-Frame-Options: DENY`; `Referrer-Policy: same-origin` (URL admin có thể chứa token đặt mật khẩu, id Lead) |

- Không trang nào nhúng được `/admin*` vào iframe, kể cả chính site. Xem trước mở tab riêng nên không bị ảnh
  hưởng; màn mới cần xem trước trong khung thì nhúng trang của site, không nhúng trang admin.
- Trang công khai không bị cấm nhúng. Chưa có CSP đầy đủ (`script-src`, `frame-src`…): thêm sau phải tính tới
  iframe Google Maps ở `/lien-he`, Turnstile và Sentry.
- HSTS không đặt trong app: TLS kết thúc ở Cloudflare, bật ở đó khi domain đã chạy HTTPS ổn định
  ([runbook VPS §8](ops/vps-runbook.md#8-deploy-tự-động-từ-github-actions)).

## Người dùng, email, phân quyền (#160)

**Email** (`lib/admin-kit/email`, app lấy qua `getMailer()` ở `lib/admin/mailer.ts`): theo env lúc chạy —
`RESEND_API_KEY` → Resend; không thì `SMTP_HOST` → SMTP; không có gì → chỉ ghi log (dev in cả thư; production
chỉ cảnh báo). Máy dev: Mailpit trong `compose.dev.yaml` (`up -d db mailpit`, `SMTP_HOST=localhost`,
`SMTP_PORT=1025`, xem thư ở http://localhost:8025). Mẫu thư tiếng Việt: `lib/admin/emails.ts`. Link trong thư
trỏ về `BETTER_AUTH_URL` (không lấy từ header Host). Việc khác cần gửi thư dùng lại `getMailer().send(...)` +
`renderEmail`; `to` nhận một địa chỉ hoặc một mảng (một thư, mọi người nhận). Thư gửi từ worker nền đi qua outbox để
lỗi thì thử lại — ví dụ email báo Lead mới (#170, mục Lead → Email báo Lead mới).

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
**cuối cùng còn dùng được** (chưa khoá, đã đặt mật khẩu) — kiểm trong transaction có advisory lock. Khoá nằm ở Vùng nguy
hiểm và hỏi lại; Mở khoá nằm ở ô riêng, không hỏi lại.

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
- **Request đầu tiên sau Xuất bản thấy bản mới** (#196): Next hết hạn tag (`executeRevalidates`) *trước* khi
  render lại trang admin và trả kết quả action, nên khi form hiện "Đã xuất bản · khách đang thấy bản này" thì
  request kế tiếp của site không còn nhận bản cũ. E2E kiểm bằng **một** request, không thử lại
  (`e2e/admin-courses.spec.ts` → "request đầu tiên…"). Trong E2E, chờ **dòng trạng thái** chứ đừng chờ toast:
  toast của lần Xuất bản trước còn trên màn hình vài giây — chờ nó là tải site trước khi action xong (đó mới là
  gốc của "site còn bản cũ ~1 giây" từng thấy ở #164, không phải Data Cache).
- Giới hạn còn lại của Next (không sửa ở app): một request site **đang** đọc DB đúng lúc Xuất bản commit (cửa sổ
  bằng một lượt đọc, ~10–30 ms) có thể ghi bản cũ vào cache *sau* khi tag đã hết hạn — Next đóng dấu thời gian
  lúc ghi, không phải lúc bắt đầu đọc. Bản cũ đó tự hết sau `CONTENT_REVALIDATE_SECONDS` (300 giây) hoặc lần
  Xuất bản kế tiếp của cùng loại mục. Chưa quan sát được trong E2E (kể cả khi có request song song liên tục).
- **Mục mới** (#246): `<khu>/moi` chỉ cấp id rồi chuyển ngay sang `<khu>/<id>?moi=1` (`newItemPath`), form trống nằm
  sẵn ở trang sửa. Lần Lưu nháp / Xuất bản đầu bỏ `?moi=1`: vẫn cùng một trang nên Next giữ nguyên form, người dùng gõ
  tiếp ngay không mất chữ. Đừng dựng form ở `moi/page.tsx`: đổi route thì form dựng lại từ DB và mất phần đang gõ. Id
  không có trong DB mà thiếu `?moi=1` → 404 (`isNewItem`, `lib/admin/edit-state.ts`).
- **Xoá** (Vùng nguy hiểm) → `usages()` khác rỗng thì từ chối và liệt kê nơi đang dùng (kèm link); không thì
  xoá bản đang chạy + nháp, ghi nhật ký. Mục chưa từng xuất bản: chỉ xoá nháp.
- **Hai người cùng sửa:** client giữ mốc `{ draftVersion, revisionId }`. Lưu / Xuất bản / Xoá với mốc cũ →
  `conflict` (ai, lúc nào) → hộp "… vừa lưu bản mới hơn lúc HH:MM". Mọi thao tác trên một mục chạy lần
  lượt nhờ `pg_advisory_xact_lock` theo (loại, id).
- **Mất phản hồi khi lưu** (#250): client nhớ nội dung những lần Lưu / Xuất bản không có phản hồi và gửi kèm lần sau
  (`EditBase.unconfirmed`, tối đa 5). Mốc lệch nhưng bản đang có do đúng người này ghi *và* đúng nội dung đã gửi →
  không phải xung đột (`isOwnLostWrite`). Nội dung khác, kể cả của chính họ ở tab khác, vẫn là `conflict`.
- **Mục bị xoá khi đang sửa** (#251): form gửi kèm `exists` (đã thấy mục trong DB); giờ không còn cả nháp lẫn bản trên
  site → `deleted`. Không dựa vào mốc được: Xoá giữ lại revision, và mục của seed chưa có mốc nào.
- **Hết phiên khi đang sửa** (#248) — form Nháp / Xuất bản và Lưu alt của Thư viện ảnh (#249), các màn khác vẫn về trang
  đăng nhập như cũ:
  - Còn cookie, phiên đã hết trong DB: action trả `signed-out` thay vì `redirect()`. Kiểm bằng `hasAdminSession()` (chỉ
    đọc) trước `requirePermission()`: `getAdminUser()` làm Better Auth xoá cookie, mà action ghi cookie thì Next vẽ lại
    trang và layout đẩy về trang đăng nhập.
  - Không còn cookie (đã Thoát ở tab khác): `proxy.ts` chuyển hướng cả request của action, client chỉ thấy lỗi. Form hỏi
    lại trang đang mở (`lib/admin-kit/signed-out.ts`): bị chuyển hướng → hết phiên, không thì là lỗi mạng.
- **Đường dẫn (slug)** của Danh mục, Trường, Nhật ký lớp học sửa được tới lần Xuất bản đầu, sau đó khoá (`checkPublish`) — slug là
  ID công khai. Khoá học và Bài viết (có trang riêng trên site) **đổi được**: Xuất bản tự ghi chuyển hướng 308 từ
  link cũ — [Đổi đường dẫn](#đổi-đường-dẫn--chuyển-hướng-165).

### Các mảnh

| Mảnh | Chỗ | Ghi chú |
|---|---|---|
| Luồng `saveDraft` / `publish` / `restore` / `remove` | `lib/admin-kit/publishing/workflow.ts` | Không phụ thuộc ORM/Next; test trong bộ nhớ: `workflow.test.ts` |
| Kiểu `EntityDefinition`, `PublishingStore` | `lib/admin-kit/publishing/types.ts` | Một loại mục = một `EntityDefinition` |
| Hook form `useDraftForm` | `lib/admin-kit/publishing/use-draft-form.ts` | Giá trị đang sửa, 4 câu trạng thái, lỗi theo trường, gọi action |
| `ActionBar`, `PublishDialog`, `PreviewDialog`, `ConflictDialog`, `DeletedDialog`, `SignedOutDialog`, `HistoryList`, `LeaveGuard`, `FormTabs` | `lib/admin-kit/ui/` | Câu chữ ở `lib/admin-kit/publishing/messages.ts` |
| Store Drizzle (drafts / revisions / audit_log) | `lib/admin/publishing-store.ts` | |
| Server Action `saveDraftAction` / `publishAction` / `restoreAction` / `deleteAction` | `lib/admin/publishing-actions.ts` | Tự `requireAdminUser()`, `updateTag` sau khi commit. Xoá xong thì `redirect()` về danh sách ngay trong action: để client tự chuyển thì Next vẽ lại trang của mục vừa mất, nháy 404. Client nhận biết bằng `actionRedirectPath` (`lib/admin-kit/action-redirect.ts`) |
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
   dùng `loadEditState` + `isNewItem`; `moi` chỉ `redirect(newItemPath(…, randomUUID()))`. Thêm đường dẫn vào `ADMIN_SECTIONS` và mục sidebar vào
   `ADMIN_NAV` đúng thứ tự plan §7.1 (`roles` nếu khu bị giới hạn vai trò).
6. E2E theo mẫu `e2e/admin-publishing.spec.ts` (trả dữ liệu về như cũ ở cuối test). Thêm một dòng vào
   `ENTITIES` của `e2e/admin-new-item.spec.ts` và `e2e/admin-delete.spec.ts`. Helper `openAdmin`,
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

## Khoá học + Đợt (#164)

Màn `/admin/khoa-hoc` (quyền `content.edit`), theo `docs/admin-ui.md` §3–§6, dùng nguyên khối Nháp / Xuất bản /
Xem trước / Lịch sử ở trên.

- **Danh sách:** tab Tất cả · Có thay đổi · Nháp · Đã xuất bản · **Ngừng tuyển** (`COURSE_STATUS_FILTERS`,
  `lib/admin/status.ts`); cột Tên (★ = Khoá đại diện), Danh mục, **Đợt đang tuyển** (mã · hạn · còn N ngày, tính
  từ bản trên site bằng `currentCohort` / `registrationDeadline` của site — `lib/admin/course-cohort-label.ts`,
  "hôm nay" theo giờ Việt Nam `adminToday()`), Trạng thái, Sửa lần cuối.
- **Trang sửa** (`components/admin/course-form.tsx`): Thông tin chung · Giới thiệu & chương trình (3 trường
  Markdown) · Đợt (N) · Ảnh · Lịch sử. Xem trước mở `/khoa-hoc/<slug>`.
- **Dữ liệu** (`CourseData`, `lib/admin/entities/course-schema.ts`): một object gồm cả mảng `cohorts` — Đợt
  Xuất bản cùng khoá, một revision. `writePublished` (`lib/admin/entities/course.ts`) ghi `courses` rồi đồng bộ
  `cohorts` theo id (xoá đợt bị bỏ, sửa đợt cũ — đặt mã tạm trước để đổi mã giữa hai đợt không vấp unique —,
  thêm đợt mới, `position` theo thứ tự trên form). Cột ↔ form dùng chung với Xem trước: `lib/db/course-entity.ts`
  (`courseColumns`, `courseOverlay`, `overlayCohorts`).
- **Khoá đại diện:** Xuất bản một khoá đại diện tự gỡ cờ của khoá đại diện cũ cùng danh mục (cùng transaction;
  khoá kia không có revision riêng). Gợi ý dưới checkbox nêu tên khoá sẽ bị gỡ.
- **Ngừng tuyển thay cho xoá** (D18): Vùng nguy hiểm có "Ngừng tuyển" / "Tuyển lại" — chỉ đổi `status` trên form
  (và bỏ khoá đại diện); bấm Xuất bản thì khoá rời danh mục, Ô tìm kiếm, sitemap, Trợ lý (đều đọc
  `getCatalog().courses`, tag `courses`). Xuất bản khoá còn làm mới tag `journal`: Nhật ký lớp học cache kèm slug
  khoá và mã đợt (#219). Badge "Ngừng tuyển" khi bản trên site đang ngừng. "Xoá khoá học" chỉ
  qua được khi không có Nhật ký lớp học / Cảm nhận học viên nào trỏ tới (`usages`, FK RESTRICT).
- **Đợt** (`components/admin/cohort-table.tsx`): bảng sửa tại chỗ; dòng Đợt đang tuyển có nhãn tím "Đang tuyển ·
  còn N ngày" (`currentCohortOf` = đúng `currentCohort` của site), đợt đã khai giảng chữ xám. Đợt đang được Nhật
  ký / Cảm nhận trỏ tới: nút xoá mờ (`referencedCohorts`); server cũng chặn (`CohortInUseError` → lỗi ở Đợt nêu mã
  đợt). Lỗi từng ô: `cohortIssues`.
- **Ảnh:** `MediaField` (cỡ `anh-bai-viet`, alt bắt buộc) → cột `courses.image_media_id` + `image_alt` (migration
  **`0009_course_image_media`**, FK RESTRICT sang `media`) + `media_usages`. Khoá seed giữ ảnh `public/` ở cột
  `image` (`imagePath` trên form, chỉ để xem); chọn ảnh Thư viện thì thay. Site: `Course.image` là biến thể WebP
  960px, thêm `imageMedia` (trang khoá vẽ bằng `<MediaPicture>`) và `imageAlt`.
- Đổi đường dẫn sau khi đã xuất bản: link cũ tự chuyển 308 sang link mới — [Đổi đường dẫn](#đổi-đường-dẫn--chuyển-hướng-165).

## Bài viết (#166)

Màn `/admin/bai-viet` (quyền `content.edit`), cùng khuôn Khoá học: Nháp / Xuất bản / Xem trước / Lịch sử của `EntityEditor`.
Xuất bản làm mới tag `blog` — /blog, trang bài, trang chủ (HOME-05/06), sitemap và Ô tìm kiếm đều đọc `getBlog()`.

- **Danh sách:** tab Tất cả · Có thay đổi · Nháp · Đã xuất bản · **Gỡ xuống** (`BLOG_POST_STATUS_FILTERS`); ô chọn
  **chuyên mục** cạnh ô tìm (`?chuyen-muc=<slug>`, giữ khi đổi tab — prop `params` / `controls` của `StatusTabs`);
  ngày đăng mới nhất lên trước. Mỗi dòng có ảnh nhỏ (`coverUrls`, `lib/admin/entities/cover.ts` — đọc một lần cho cả
  danh sách, không truy vấn theo từng dòng), chuyên mục dưới tiêu đề, "Ưu đãi hot" dưới ngày đăng.
- **Trang sửa** (`components/admin/blog-post-form.tsx`): Thông tin chung (tiêu đề, đường dẫn, chuyên mục, ngày đăng —
  mặc định hôm nay —, tóm tắt, Ưu đãi hot, hashtag) · Nội dung (`MarkdownEditor`) · Ảnh (`MediaField`, cỡ
  `anh-bai-viet`, alt bắt buộc; bài seed giữ ảnh `public/` qua prop `legacy` tới khi chọn ảnh Thư viện) · Lịch sử.
  Xem trước mở `/blog/<slug>`. Ô "Khách đang thấy trên site"
  (`LiveTile`) chỉ có khi bản trên site đang hiện; đã Gỡ xuống thì không có.
- **Dữ liệu** (`BlogPostData`, `lib/admin/entities/blog-post-schema.ts`): chuyên mục lưu bằng **slug** (5 chuyên mục cố
  định) để schema Xuất bản kiểm được quy tắc Ưu đãi ở client. Cột ↔ form và chồng nháp Xem trước dùng chung:
  `lib/db/blog-entity.ts` (`blogPostColumns`, `blogPostOverlay`, `draftHashtags`, `normalizeHashtag`).
- **Ưu đãi hot chỉ cho chuyên mục Ưu đãi:** `blogPostPublishSchema` báo lỗi ngay ở ô "Ưu đãi hot" khi Xuất bản
  (`HOT_OFFER_ONLY_UU_DAI`); trigger DB `blog_posts_hot_offer_only_uu_dai` (migration 0001) vẫn là chốt cuối, lỗi của
  nó được đổi thành cùng câu ở cùng ô (`dbErrorToFields`).
- **Hashtag:** gõ rồi Enter / dấu phẩy, × để bỏ (`components/admin/hashtag-field.tsx`); chuẩn hoá ngay (bỏ #, bỏ
  dấu, chữ thường, chỉ chữ + số — CHECK `hashtags_slug_format`), tối đa 10. Xuất bản tạo hashtag chưa có và thay
  toàn bộ liên kết `blog_post_hashtags` của bài; hashtag không còn bài nào vẫn nằm trong bảng `hashtags` (vô hại).
- **Gỡ xuống thay cho xoá** (D18): migration **`0011_blog_admin`** thêm `blog_posts.status` (`dang_hien` /
  `go_xuong`) + `image_media_id` (FK RESTRICT) + `image_alt`. Vùng nguy hiểm có "Gỡ xuống" / "Hiện lại trên site" —
  chỉ đổi trạng thái trên form, Xuất bản mới có hiệu lực. `readBlog` bỏ bài Gỡ xuống, nên bài rời /blog, trang
  chủ, sitemap, Ô tìm kiếm và `/blog/<slug>` trả 404; dữ liệu, Lịch sử và ảnh đang dùng còn nguyên. Bài đã từng
  Xuất bản **không xoá được** (`blogPostEntity` không có `deletePublished`); bài chỉ có nháp thì "Xoá bài viết".
- Site: `BlogPost.image` là biến thể WebP 960px khi bài dùng ảnh Thư viện, `imageAlt` dùng cho ảnh của Blog Preview
  Popup (thẻ bài vẫn vẽ ảnh như trang trí).
- Test: `lib/admin/entities/blog-post-schema.test.ts`, `lib/db/blog-entity.test.ts`, `lib/admin/blog-post.db.test.ts`,
  E2E `e2e/admin-blog.spec.ts` (bài mới có đường dẫn riêng mỗi lần chạy, kết thúc ở Gỡ xuống).

## Đổi đường dẫn → chuyển hướng (#165)

ADR-0011 → Consequences: slug của Khoá học / Bài viết là một phần URL công khai, đổi mà không chuyển hướng thì gãy
link đã chia sẻ và mất thứ hạng tìm kiếm.

- **Trang sửa:** ô Đường dẫn (`SlugField` với prop `redirect`) vẫn sửa được sau khi đã xuất bản; gợi ý dưới ô nói
  trước "Khi Xuất bản, link cũ /khoa-hoc/a tự chuyển sang /khoa-hoc/b." Nhật ký lớp học (`/lop-hoc-thuc-te/<slug>`) làm
  giống hệt từ #197. Danh mục, Trường vẫn khoá slug sau lần Xuất bản đầu (`checkPublish` — không có trang riêng).
- **Xuất bản:** `writePublished` của `courseEntity` / `blogPostEntity` / `journalEntity` gọi `syncRedirect(db, đường dẫn cũ | null,
  đường dẫn mới)` (`lib/db/redirects.ts`) trong **cùng transaction** — trùng slug với mục khác thì rollback cả
  chuyển hướng. Ba quy tắc giữ bảng `redirects` luôn rút gọn (không chuỗi, không vòng):
  1. đường dẫn mới có trang → gỡ dòng chuyển hướng **đi từ** nó (đổi về slug cũ, hoặc mục mới lấy lại slug cũ);
  2. các dòng đang trỏ tới đường dẫn cũ trỏ thẳng tới đường dẫn mới (đổi hai lần: link đầu đi thẳng tới link cuối);
  3. thêm dòng cũ → mới.
  Xoá hẳn một khoá (chỉ khi không còn gì trỏ tới) gỡ luôn các chuyển hướng tới nó (`dropRedirectsTo`).
- **Site:** `/khoa-hoc/[slug]`, `/blog/[slug]`, `/lop-hoc-thuc-te/[slug]` và link cũ `/khoa-hoc?course=<slug>` tra bảng **chỉ khi** slug không
  còn trang nào (`getRedirect`, `lib/content.ts`, cache tag `redirects` — làm mới khi Xuất bản Khoá học / Bài viết)
  → `permanentRedirect` (308). Cache tag `redirects` được làm mới khi Xuất bản Khoá học / Bài viết / Nhật ký. Trang đang sống luôn thắng chuyển hướng. Sitemap, Ô tìm kiếm, Trợ lý đọc slug hiện tại
  nên không bao giờ chứa link cũ.
- Bài / nhật ký **Gỡ xuống** giữ chuyển hướng tới nó: link cũ 308 sang trang của nó, trang đó 404 như mọi mục Gỡ xuống.
- Thêm cho loại mục khác có trang riêng (như Nhật ký lớp học đã làm ở #197): gọi `syncRedirect` trong
  `writePublished`, thêm `CONTENT_TAGS.redirects` vào dòng `ENTITIES`, tra `getRedirect` trước `notFound()` ở trang,
  truyền `redirect` cho `SlugField`.
- Test: `lib/db/redirects.test.ts` (quy tắc thuần, mọi dãy 5 lần đổi slug), `lib/admin/course.db.test.ts` +
  `blog-post.db.test.ts` + `journal.db.test.ts` (SQL thật), E2E `e2e/slug-redirect.spec.ts` (khoá Ngừng tuyển riêng mỗi
  lần chạy) + `e2e/admin-blog.spec.ts` bước 6 + `e2e/admin-journal.spec.ts`.
## Lớp học thực tế: Nhật ký, bộ ảnh, Cảm nhận học viên (#167)

Khu `/admin/lop-hoc-thuc-te` (quyền `content.edit`) có hai danh sách, chuyển bằng hàng nút đầu trang
(`components/admin/journal-section-nav.tsx`): **Nhật ký lớp học** (`/admin/lop-hoc-thuc-te`) và **Cảm nhận học viên**
(`/admin/lop-hoc-thuc-te/cam-nhan`). Cả hai là loại mục của Nháp / Xuất bản (`journal`, `review` trong `ENTITIES`), Xuất
bản làm mới tag `journal` (trang Lớp học thực tế, trang từng nhật ký, "Lớp học gần đây" ở trang chủ, sitemap). "Thư viện
ảnh" của trang Lớp học thực tế không phải mục riêng (CONTEXT.md): ảnh nằm trong bộ ảnh của từng nhật ký.

- **Khoá → Đợt** (`components/admin/course-cohort-fields.tsx`, dùng chung cho hai form): ô Đợt chỉ liệt kê đợt **của khoá
  đang chọn** (kể cả đợt đã qua, mới nhất trước; khoá Ngừng tuyển vẫn chọn được và có ghi chú); đổi khoá thì bỏ đợt đã
  chọn; chưa chọn khoá thì ô Đợt mờ. DB chặn thêm bằng khoá ngoại ghép (`*_cohort_fk` → lỗi ở ô Đợt). Danh sách lấy từ
  `courseCohortOptions` (`lib/admin/entities/journal.ts`).
- **Nhật ký** (`components/admin/journal-form.tsx`): Thông tin chung (tiêu đề, đường dẫn — đổi được sau khi đã lên site,
  link cũ tự chuyển 308, xem Đổi đường dẫn —, loại, ngày, khoá + đợt, địa điểm, hình thức, số học viên, chứng chỉ) · Nội
  dung (`MarkdownEditor`) · Bộ ảnh (N) · Lịch sử. Xem trước mở `/lop-hoc-thuc-te/<slug>`.
  Ô "Khách đang thấy trên site" theo cùng luật với Bài viết: đã Gỡ xuống thì không có.
- **Gỡ xuống thay cho xoá** (D18, #197): migration **`0015_journal_status_photo_alt`** thêm `class_journal_entries.status`
  (enum `class_journal_status`: `dang_hien` / `go_xuong`). Vùng nguy hiểm có "Gỡ xuống" / "Hiện lại trên site" — chỉ đổi
  trạng thái trên form, Xuất bản mới có hiệu lực (ghi `audit_log` như mọi lần Xuất bản). `readClassJournal` bỏ nhật ký Gỡ
  xuống, nên nhật ký rời `/lop-hoc-thuc-te` (bảng tin, Thư viện ảnh, bài liên quan), "Lớp học gần đây" ở trang chủ,
  sitemap, và `/lop-hoc-thuc-te/<slug>` trả 404; dữ liệu, bộ ảnh (vẫn tính là "đang dùng" ở Thư viện ảnh) và Lịch sử còn
  nguyên. Danh sách có tab **Gỡ xuống** (`JOURNAL_STATUS_FILTERS`). Nhật ký đã từng Xuất bản **không xoá được**
  (`journalEntity` không có `deletePublished`); nhật ký chỉ có nháp thì "Xoá nhật ký".
- **Bộ ảnh** (`components/admin/photo-album-field.tsx`): `+ Thêm ảnh từ Thư viện` mở `MediaPickerDialog`
  (`lib/admin-kit/ui/media-picker.tsx`, giờ được export) — mỗi lần một ảnh, một ảnh không thêm hai lần. Đổi thứ tự bằng
  **kéo thả**: chuột kéo cả dòng (HTML5 drag & drop), ngón tay kéo tay nắm (pointer event); bàn phím dùng nút Lên /
  Xuống hoặc phím mũi tên ở tay nắm. Ảnh đầu tiên là ảnh đại diện. Xuất bản bắt buộc ≥ 1
  ảnh, tối đa `MAX_JOURNAL_PHOTOS`.
- **Alt từng ảnh** (#197): mỗi ảnh trong bộ ảnh có ô "Mô tả ảnh N (alt)". Ảnh Thư viện bắt buộc có alt khi Xuất bản —
  lỗi `PHOTO_ALT_MISSING` hiện ngay dưới ô của đúng ảnh (khoá lỗi `photos.<i>.alt`); ảnh tĩnh của seed để trống được.
  DB chặn thêm bằng `CHECK class_journal_photos_media_alt` (cột `class_journal_photos.alt`); migration 0015 điền alt cho
  ảnh Thư viện đã Xuất bản trước đó bằng đúng câu site đang hiện. Site: `ClassJournalEntry.photoAlts` (cùng thứ tự với
  `photos`, chỉ có khi có ít nhất một alt riêng) → `journalPhotoAlt` (`lib/class-journal.ts`): alt riêng, trống thì
  "<tiêu đề> — ảnh N". Nháp cũ chưa có `alt` được coi là alt trống.
- **Dữ liệu** (migration **`0012_journal_admin`**): `class_journal_photos.src` thành nullable + cột `media_id` (FK
  `RESTRICT` sang `media`), `CHECK class_journal_photos_source` (đúng một trong hai). Giá trị form một ảnh là `{ mediaId }`
  hoặc `{ path }` (ảnh tĩnh của seed, chỉ giữ hoặc bỏ được), kèm `alt`. Xuất bản thay cả bộ ảnh (thứ tự =
  `position`) và ghi `media_usages` với trường `photos.<i>` (Thư viện ảnh hiện "Nhật ký lớp học “…” · Ảnh 3 của bộ ảnh").
  Site: ảnh Thư viện là biến thể WebP rộng `JOURNAL_PHOTO_WIDTH` (1440px) — `ClassJournalEntry.photos` vẫn là `string[]`.
- **Cảm nhận học viên** (`components/admin/review-form.tsx`): checkbox **"Học viên đã đồng ý cho VTN đăng cảm nhận này"**
  đứng đầu form. Chưa tick: Lưu nháp được, Xuất bản bị chặn (`reviewPublishSchema` → lỗi ở ô đồng ý, `CONSENT_MISSING`);
  DB chặn thêm bằng `CHECK student_reviews_consent_given`, nên bảng `student_reviews` chỉ có cảm nhận đã được đồng ý. Học
  viên rút lại đồng ý → Xoá ở Vùng nguy hiểm. Xem trước mở `/lop-hoc-thuc-te?tab=reviews`; nháp chưa đồng ý không hiện
  ở bản xem trước.
- **Xem trước:** `journalOverlay`, `overlayJournalPhotos`, `overlayReviews` (`lib/db/journal-entities.ts`, gọi trong
  `readClassJournal`). Nháp trỏ tới đợt không thuộc khoá bị bỏ qua.
- Test: `lib/admin/entities/journal-schema.test.ts`, `lib/class-journal.test.ts`, `lib/admin/journal.db.test.ts`, E2E
  `e2e/admin-journal.spec.ts` (thêm nhật ký mới, kéo thả thứ tự ảnh, alt thiếu ở đúng ảnh, đổi đường dẫn → 308, Gỡ xuống →
  404 / Hiện lại, cảm nhận chưa đồng ý; nhật ký E2E kết thúc ở Gỡ xuống).

## Cài đặt site và Pháp lý (#169)

Màn `/admin/cai-dat` (quyền `content.edit`): ba mục cố định, mỗi mục Nháp / Xuất bản / Xem trước / Lịch sử riêng của
`EntityEditor` (không Thêm / Xoá mục), và — **chỉ Quản trị viên** (`legal.edit`) — hai trang Pháp lý. Biên tập viên thấy
khu Cài đặt site nhưng không thấy dòng Pháp lý; mở thẳng trang sửa Pháp lý → về Tổng quan `?khong-du-quyen=1`.

| Mục | Loại mục (`entity_type`) | Bảng | Hiện ở | Tag |
|---|---|---|---|---|
| Thông tin công ty | `company-info` | `site_settings` (một dòng) | Footer mọi trang (cả pháp nhân / MST), Liên hệ, Giới thiệu, trang khoá học / bài viết, popup Gọi lại (Zalo), Trợ lý tư vấn AI (hotline) | `settings` |
| Mạng xã hội | `social-links` | `social_links` (cả danh sách) | Footer, Liên hệ, Giới thiệu | `settings` |
| Câu hỏi thường gặp (FAQ) | `faqs` | `faqs` (cả danh sách, thứ tự = `position`) | `/lien-he` | `settings` |
| Huy hiệu đối tác (**ẩn**, #198) | `partner-badges` | `partner_badges` | Không trang nào — xem dưới | `settings` |
| Chính sách bảo mật, Điều khoản sử dụng | `legal-document` | `legal_documents` (id dòng) | `/chinh-sach-bao-mat`, `/dieu-khoan-su-dung`, sitemap | `legal` |

- **Id cố định:** các mục Cài đặt site là cả một bảng, nên id trong `drafts` / `revisions` là UUID cố định
  (`SETTINGS_SECTIONS`, `lib/db/settings-entities.ts`). Danh sách được thay cả khi Xuất bản; câu hỏi / huy hiệu giữ id
  dòng = `key` trên form.
- **Quyền theo loại mục:** `ENTITIES` (`lib/admin/entities/index.ts`) có thêm `permission` (mặc định `content.edit`;
  `legal-document` là `legal.edit`). `publishing-actions.ts` gọi `requirePermission(permission)` ở mọi action, nên
  Biên tập viên gọi thẳng Server Action cũng bị chặn.
- **Thông tin công ty** (migration **`0014_site_settings_admin`**): thêm `email`, `zalo_url`, `head_office`,
  `office_address` (nhiều dòng), `partner_phone`, `partner_email` — trước đây viết cứng trong footer, trang Liên hệ,
  trang Giới thiệu, popup Gọi lại. Migration điền đúng giá trị đang hiện cho dòng đã có và đổi `hotline` thành chỉ
  số (`038.260.2840`; nhãn "Phòng Đào tạo" nằm ở chỗ hiện). Số điện thoại: chỉ số, dấu chấm, khoảng trắng, 9–12 chữ
  số; link gọi `telHref` (`lib/contact.ts`). Header của site không có số điện thoại.
- **Pháp nhân** (#198, migration **`0016_site_settings_legal`**, tab "Pháp nhân" của form): `legal_name` (tên pháp
  nhân), `tax_code` (mã số thuế: 10 chữ số, chi nhánh thêm `-001`…), `brand_name` (dòng Tên thương hiệu, © Copyright,
  alt logo) — footer đọc từ `useSiteSettings()`. Migration điền đúng giá trị footer đang hiện cho dòng đã có.
- **Huy hiệu đối tác ẩn khỏi admin** (#198, chủ dự án chốt 18/12/2026): các vòng tròn chữ (USSH, SGT, VINH…) chỉ có ở
  mockup cũ `html/VTN Landing Page.html`; bản dựng v0.3 thay HOME-03 "Đối tác uy tín" bằng ảnh dải logo
  `public/home/dstruong-home03-doitac.webp`, nên site không có chỗ hiện huy hiệu. Danh sách Cài đặt site không còn
  dòng này, trang sửa (`SETTINGS_SECTIONS.partners.id`) trả 404, form `PartnerBadgesForm` đã xoá (còn trong lịch sử
  git). Bảng `partner_badges`, seed, entity (`ENTITIES["partner-badges"]`, để Lịch sử / Nhật ký hoạt động cũ vẫn đọc
  được) và Xem trước giữ nguyên — bật lại = thêm lại form, dòng danh sách và nhánh trang sửa.
- **Trợ lý tư vấn AI** (#198): hotline trong system prompt và câu fallback lấy từ Thông tin công ty —
  `getCourseCatalog()` (`lib/content.ts`) trả kèm `hotline`; câu fallback là `fallbackText(hotline)`
  (`lib/chat-prompt.ts`), khung chat dựng cùng câu từ `useSiteSettings()` khi mạng lỗi. `/api/chat` không đọc được DB
  thì câu fallback không có số (`fallbackText()`), không viết cứng số nào. E2E so khớp bằng
  `fallbackText(companyInfo.hotline)`.
- **Mạng xã hội:** chỉ các mạng có icon trong `public/footer/` (`SOCIAL_NETWORKS`), mỗi mạng một link (slug = mạng).
  Link trống → icon ẩn; "Link tạm" phải trỏ về trang của site (`/…`) và mở tại tab.
- **Trang Pháp lý:** sửa tiêu đề, tóm tắt (meta description) và nội dung bằng `MarkdownEditor`; đường dẫn không đổi
  được. **Ngày cập nhật không có trên form:** Xuất bản đổi tiêu đề / tóm tắt / nội dung thì `updated_at` = hôm nay
  giờ Việt Nam, không đổi thì giữ (`legalUpdatedAt`). Với Chính sách bảo mật ngày này là `policy_version` của mỗi
  Lead (D22) — `/api/lead` đọc bằng `getPrivacyPolicyVersion()` (`lib/content.ts`), luôn từ bản **đang chạy**, kể cả
  khi người gửi đang Xem trước. Hai lần Xuất bản trong một ngày cùng một ngày: bản chính xác khách thấy là revision có
  `published_at` ngay trước `consent_shown_at` của Lead. `lib/data/legal.ts` giờ chỉ là seed.
- **Xem trước:** `overlaySettingsDrafts` / `overlayLegalDrafts` (`lib/db/settings-entities.ts`) trong
  `readSiteSettings` / `readLegalDocuments`. Bản Xem trước của trang Pháp lý hiện ngày cập nhật hôm nay nếu nháp đổi
  nội dung (đúng như sau khi Xuất bản).
- Test: `lib/admin/entities/site-settings-schema.test.ts`, `lib/db/settings-entities.test.ts`, `lib/contact.test.ts`,
  `lib/admin/site-settings.db.test.ts`, E2E `e2e/admin-settings.spec.ts` (hotline → footer mọi trang, sửa FAQ, Biên
  tập viên không vào được Pháp lý; pháp nhân / MST → footer mọi trang), `lib/chat-prompt.test.ts`,
  `lib/chat-service.test.ts` (đổi hotline → Trợ lý dùng số mới).

## Trình soạn Markdown (#164)

`<MarkdownEditor>` (`lib/admin-kit/ui/markdown-editor.tsx`, Tiptap) — dùng cho mọi trường Markdown (Khoá học;
Bài viết #166, trang Pháp lý #169):

```tsx
<Field name="body" label="Nội dung" error={errors.body}>
  {(control) => <MarkdownEditor {...control} label="Nội dung" value={values.body} onChange={(md) => setValue("body", md)} />}
</Field>
```

- Vào/ra là **chuỗi Markdown**, không lưu HTML/JSON. Đọc bằng đúng bộ phân tích site dùng (micromark + GFM như
  `components/site/markdown.tsx`), ghi bằng `mdast-util-to-markdown` — `lib/admin-kit/markdown/convert.ts`
  (`markdownToDoc`, `docToMarkdown`, hàm thuần, test không cần DOM).
- Thanh công cụ: Đậm, Nghiêng, Tiêu đề (cấp 2) / Tiêu đề nhỏ (cấp 3), Danh sách, Danh sách số, Liên kết; thêm
  xuống dòng cứng (Shift+Enter). Xuống dòng mềm trong đoạn thành khoảng trắng (site cũng hiện vậy).
- Nội dung có thứ trình soạn không có (bảng, ảnh, trích dẫn, code…) → ô Markdown thô kèm lời giải thích, để
  không mất gì.
- Mở trang không làm form "Có thay đổi": trình soạn chỉ gửi `onChange` khi người dùng sửa. Giá trị đổi từ ngoài
  (Khôi phục) được nạp lại.
- Test khứ hồi Markdown → trình soạn → Markdown giữ nguyên nghĩa (`markdownMeaning`) cho **mọi** nội dung khoá
  học, bài viết, nhật ký, pháp lý hiện có: `lib/admin/markdown-content.test.ts`.

## Chưa làm

- `LeaveGuard` bắt click link và form `data-leave-guard` (Đăng xuất) + `beforeunload`; nút Back của trình
  duyệt chưa chặn được (App Router chưa có API). Việc dở không có gì để lưu (tải ảnh lên, #252) thì truyền `text` thay
  cho `onSave`: hộp chỉ còn Rời trang · Ở lại, và link chỉ đổi query của trang đang mở thì không hỏi.
- Đổi thứ tự Danh mục / Trường (kéo thả `position`): mục mới đứng cuối.
- Trường (University) hiện chưa hiện trên trang nào của site — chỉ vào tri thức của Trợ lý tư vấn AI — nên
  E2E kiểm "site đổi ngay" bằng thanh danh mục `/khoa-hoc` (Danh mục); Trường được kiểm ở DB (`pnpm test:db`).

## Thư viện ảnh (#162)

Màn `/admin/thu-vien-anh`: lưới ảnh, tìm theo tên file / alt, chọn một cỡ để đánh dấu ảnh sai tỉ lệ, trang
chi tiết (các cỡ đã nén, alt mặc định, "Hợp với chỗ nào", "Đang dùng ở", Vùng nguy hiểm). Ảnh đang được dùng
không xoá được; hộp báo lỗi liệt kê nơi dùng kèm link.

Tab lọc `?loc=thieu-mo-ta|chua-dung` cộng dồn với `q`, `co`, `trang` (`lib/admin/media-filters.ts`; số đếm:
`countMedia`). Thiếu mô tả = chưa có alt mặc định; Chưa dùng = không có dòng nào trong `media_usages`, nháp không tính.
Tải lên bằng nút hoặc thả file vào bất kỳ đâu trên màn (`MediaUploader`).

### Luồng upload

`uploadMediaAction` (Server Action, `requirePermission("content.edit")`) → `processImage` (`lib/admin-kit/media/process.ts`):
đọc nội dung để biết có phải ảnh (không tin tên file / MIME), chỉ nhận **JPG, PNG, WebP, AVIF**, tối đa
**10 MB** và **40 triệu điểm ảnh**, xoay theo EXIF, bỏ metadata (GPS…) → sinh **AVIF + WebP** ở 480 / 960 /
1440 / 1920 px (không phóng to quá ảnh gốc) → ghi lên lớp lưu trữ dưới khoá `<id>/<rộng>w.<định dạng>` →
dòng `media` + `audit_log` (`upload`). Ghi DB lỗi thì xoá file vừa ghi. File gốc không được giữ.

Nhiều ảnh thì client gọi action lần lượt từng ảnh. Còn ảnh đang tải mà rời trang thì hỏi trước (#252). Chọn Rời trang bằng
link trong admin: các ảnh còn lại vẫn tải tiếp ở nền, nhưng lỗi của từng ảnh không hiện nữa. Tải lại hay đóng tab thì dừng.

Ảnh phục vụ ở **`/media/<khoá>`** (`app/(admin)/media/[...key]/route.ts`, không cần đăng nhập, cache
`immutable` vì id không dùng lại). URL này không đổi khi đổi nơi lưu.

### Lớp lưu trữ

`MediaStorage` (`lib/admin-kit/media/storage.ts`): `put` / `get` / `deletePrefix`. Chọn theo cấu hình ở
`lib/admin/media-storage.ts`:

| `MEDIA_STORAGE` | Nơi lưu |
|---|---|
| `local` (mặc định) | Ổ đĩa ở `MEDIA_DIR`: `./.media` khi dev (gitignore), `/app/media` trong image = volume `media` của compose |
| `s3` | Chưa viết (R2, plan §4). Viết một `MediaStorage` mới trong `lib/admin-kit/media`, thêm vào bộ test hợp đồng `storageContract` ở `storage.test.ts` |

### Bảng

- `media` (migration `0007_media`): `key`, tên file, định dạng + dung lượng gốc, `width`/`height`, `variants`
  (jsonb: khoá, cỡ, định dạng, byte), `alt` mặc định, `uploaded_by`, `created_at`.
- `media_usages`: một dòng cho mỗi trường ảnh của một mục **đã xuất bản** (`entity_type`, `entity_id`,
  `field`). Khoá ngoại sang `media` là `RESTRICT`: DB tự chặn xoá ảnh còn được dùng. Nháp không tính: Xuất bản
  một nháp trỏ tới ảnh vừa bị xoá thì khoá ngoại báo lỗi và Xuất bản rollback.

### Thêm trường ảnh vào một loại mục (#164, #166–#168)

1. **Dữ liệu:** trường ảnh có giá trị `MediaRef` = `{ mediaId, alt }` hoặc `null`. Schema ở
   `lib/admin/entities/media-ref.ts`: `mediaRefDraft()` cho `draftSchema`, `mediaRefRequired()` /
   `mediaRefOptional()` cho `publishSchema` (thiếu ảnh → "Chọn ảnh từ Thư viện ảnh.", thiếu alt → "Thiếu mô tả
   ảnh (alt).", lỗi gắn đúng tên trường).
2. **Bảng typed:** cột `<truong>_media_id uuid references media(id) on delete restrict` + cột alt (hoặc giữ
   đường dẫn ảnh nếu màn đó cần). Site đọc `media.variants` qua `lib/content.ts` và vẽ bằng
   `<MediaPicture image={…} alt={…} sizes=… />` (`components/site/media-picture.tsx`, `<picture>` AVIF/WebP,
   có `width`/`height`; `priority` cho Headbanner).
3. **Nơi dùng:** trong `writePublished` gọi `setMediaUsages(db, TYPE, id, { image: data.image?.mediaId,
   mobileImage: data.mobileImage?.mediaId })`; trong `deletePublished` gọi `clearMediaUsages(db, TYPE, id)`.
   (Import từ `lib/admin/media-usages.ts`, không từ `lib/admin/media.ts` — file đó đọc sổ `ENTITIES` nên import
   từ một `EntityDefinition` sẽ thành import vòng.) Map lỗi khoá ngoại `MEDIA_USAGE_FK` trong `dbErrorToFields` ("Ảnh này vừa bị xoá khỏi Thư viện ảnh. Chọn
   ảnh khác."). Thêm một dòng vào `MEDIA_USAGE_TYPES` (`lib/admin/media.ts`): tên loại, khu admin, nhãn
   trường, để màn Thư viện ảnh nói đúng "Banner “…” · Ảnh điện thoại".
4. **Form:** trong `tabs={({ values, setValue, errors }) => [...]}` của `EntityEditor` (khai `fields: ["image"]`
   cho tab để tab có lỗi được đánh dấu):

   ```tsx
   <MediaField
     name="image"
     label="Ảnh máy tính"
     value={values.image}
     onChange={(image) => setValue("image", image)}
     expected={mediaPreset("headbanner")!}   // lib/admin/media-presets.ts → "Cỡ cần: 1920 × 720", cảnh báo sai tỉ lệ
     error={errors.image}
   />
   ```

   Hộp chọn ảnh không upload (docs/admin-ui.md §4): có link mở Thư viện ảnh ở tab mới. Chọn ảnh khi alt còn
   trống thì điền sẵn alt mặc định của ảnh. Phần chung (không biết VTN) là `MediaPicker` ở
   `lib/admin-kit/ui/media-picker.tsx`.

Cỡ mong muốn của từng chỗ đặt ảnh nằm ở `MEDIA_PRESETS` (`lib/admin/media-presets.ts`, lấy từ ảnh Dev Handoff
v1.0 trong `public/`). Thêm chỗ đặt ảnh mới thì thêm một dòng.

### Docker

Image đặt `MEDIA_DIR=/app/media`, thư mục rỗng của user `node`; `compose.yaml` gắn volume có tên `media` vào
đó (volume mới được chép quyền từ image, nên app ghi được). Volume sống qua các lần deploy. **Chưa có trong
`infra/backup-db.sh`** — sao lưu volume ảnh là việc riêng.

## Banner (#168)

Màn `/admin/banner` (quyền `content.edit`): **Headbanner của từng trang** (Trang chủ, Khoá học, Blog và Bài viết, Liên hệ,
Lớp học thực tế) và **Banner nghề nghiệp**. Danh sách cố định: không Thêm / Xoá, chỉ sửa → Nháp → Xuất bản; Xem trước,
Lịch sử, Khôi phục có sẵn của `EntityEditor`. Xuất bản làm mới tag `banners` (`lib/content-tags.ts`).

### Dữ liệu (migration `0010_banner_admin`)

- `headbanner_pages` (mới): một dòng mỗi trang (`page` unique) + `title` = `<h1>` ẩn của trang (rỗng = trang có `<h1>`
  thật — Blog). `id` của dòng là id của mục `headbanner` trong drafts / revisions. Migration tự thêm 5 dòng với
  `<h1>` đang viết trong code trước đây; seed ghi đè từ `headbannerTitles` (`lib/data/site.ts`).
- `headbanner_slides`, `career_banners`: mỗi ảnh là **hoặc** đường dẫn ảnh tĩnh trong `public/` (`image`,
  `mobile_image` — dữ liệu seed) **hoặc** ảnh Thư viện (`image_media_id`, `mobile_image_media_id`, FK `RESTRICT`), CHECK
  `*_image_source`. Slide có thêm `href` (bấm slide mở link; NULL = chỉ là ảnh).
- Một mục Headbanner = trang + danh sách slide; Xuất bản thay cả danh sách (thứ tự = `position`). Nơi dùng ảnh ghi
  `media_usages` với trường `slides.<i>.image` / `slides.<i>.mobileImage` (Thư viện ảnh hiện "Headbanner · Trang chủ ·
  Slide 1 · Ảnh điện thoại").
- Hàm đổi dữ liệu form ↔ cột và chồng nháp cho Xem trước (`overlayBannerDrafts`) ở `lib/db/banner-entities.ts` (site
  dùng được); `HEADBANNER_PAGES` ở đó quy định trang của site + cỡ ảnh (`MEDIA_PRESETS`) của từng trang.

### Màn sửa

- **Headbanner:** `<h1>` ẩn (trừ Blog), các slide: ảnh máy tính, alt, ảnh điện thoại (≤ 767px), link; nút Lên / Xuống /
  Bỏ slide, `+ Thêm slide` (tối đa 8). Một alt cho cả hai ảnh của slide. Xuất bản bắt buộc: ít nhất một slide, mỗi slide
  có hai ảnh và **alt** (lỗi báo đúng slide nhờ khoá `slides.<i>.<trường>` của `zodFieldErrors`). Liên hệ / Lớp học thực
  tế có alt rỗng trong seed (ảnh trang trí) → lần Xuất bản đầu phải điền alt.
- **Banner nghề nghiệp:** chế độ Hình + chữ / Chỉ hình, nhãn, tiêu đề (≤ 2 dòng), cỡ chữ 70–140% (thanh trượt), alt
  (Chỉ hình), link, hai ảnh. **Xem trước trực tiếp** bằng đúng `CareerBanner` của site (bản máy tính) trong form. Xuất bản
  bỏ trường của chế độ kia (CHECK `career_banners_mode_fields`).
- Ảnh chọn bằng `BannerImageField` (`components/admin/banner-image-field.tsx`): `MediaField` không có ô alt
  (`showAlt={false}`); ảnh tĩnh cũ hiện qua prop `legacy` của `MediaPicker` (xem trước, cỡ thật, cảnh báo sai tỉ lệ) cho
  tới khi đổi sang ảnh Thư viện. Cỡ cần: 1920 × 720 / 1200 × 1200 (Trang chủ, Khoá học, Blog), 1920 × 340 / 1920 × 995
  (Liên hệ, Lớp học thực tế), Banner nghề nghiệp 1920 × 384 / 1080 × 1080.
- Hộp nhắc "Chữ in trong ảnh phải khớp alt (và h1)" ở đầu form.

### Site

`HeadbannerSlide.image` / `mobileImage` và ảnh của `CareerBanner` là `SiteImage` (`lib/media.ts`): chuỗi = ảnh tĩnh,
object = ảnh Thư viện. `pictureSources` / `imageSrc` dựng `<source>` (ảnh điện thoại trước, `media="(max-width: 767px)"`;
ảnh Thư viện có AVIF + WebP theo `sizes`). Khung giữ tỉ lệ của trang như cũ (`--hb-ratio`, `--hb-ratio-mobile`).
`<h1>` ẩn đến từ DB qua `headbannerTitle` của từng `get…Content()`.

E2E: `e2e/admin-banner.spec.ts` (trang chủ: sửa alt, Xem trước, Xuất bản; `/khoa-hoc`: thêm rồi bỏ slide ảnh Thư viện,
ảnh điện thoại ≤ 767px; Banner nghề nghiệp). DB: `lib/admin/banner.db.test.ts`.


## Lead (#171)

Màn `/admin/lead` (plan §7.1, D8, D19, O6): danh sách Lead mới nhất trước, trang một Lead, Xuất CSV. Không có Nháp /
Xuất bản — mỗi thay đổi có hiệu lực ngay và ghi `audit_log`. Quyền `leads.manage`: Quản trị viên **và** Biên tập viên
(plan §7.3 "xem/xử lý Lead"); owner thêm vai Tư vấn viên (O5) thì chỉ cần cho vai đó quyền này.

### Trạng thái Lead (O6) là cấu hình

`LEAD_STATUSES` ở `lib/lead-status.ts`: Mới → Đã liên hệ → Đã đăng ký / Không liên lạc được / Không quan tâm (mặc định
O6). Cột `leads.status` là `text` + CHECK `leads_status_valid` **sinh từ danh sách đó** (không phải enum Postgres).
Owner trả lời O6 khác: sửa `LEAD_STATUSES` → `pnpm db:generate` → thêm vào migration mới câu `UPDATE` chuyển Lead đang ở
trạng thái bị bỏ → thêm kiểu badge (`components/admin/lead-badges.tsx`, TypeScript báo thiếu). Đổi trạng thái tự do
(không ép thứ tự), để Tư vấn viên sửa được khi bấm nhầm. Migration `0008_lead_admin` chuyển `da_xu_ly` (bộ tạm của
#157) sang `da_lien_he` và thêm cột `note`.

### Hẹn gọi lại

Cột `leads.call_back_at`: giờ Tư vấn viên định gọi tiếp. Chỉ đi cùng `LEAD_CALLBACK_STATUSES` (Đã liên hệ, Không liên lạc
được), CHECK `leads_call_back_status` sinh từ danh sách đó. Luật thuần ở `lib/admin/lead-callback.ts`, mọi giờ là giờ Việt Nam:

- **Đặt lịch** khi ghi kết quả cuộc gọi (`LeadCall` → Hẹn gọi lại) hoặc ở trang một Lead (Chọn giờ hẹn / Dời hẹn / Bỏ hẹn).
  Trạng thái và lịch lưu **cùng một lần** (`setLeadProgress`), xa nhất 366 ngày.
- **Gọi xong thì lịch xong** (`callbackAfterCall`): ghi kết quả mà không hẹn giờ mới thì lịch tới hết hôm nay được khép, kể
  cả khi kết quả như cũ; lịch từ ngày mai còn nguyên. Chuyển sang Đã đăng ký, Không quan tâm hoặc Mới thì bỏ lịch.
- **Hiện lại:** ô "Hẹn gọi lại hôm nay" ở Tổng quan, tab Hẹn gọi lại (`?trang-thai=hen-goi-lai`, hẹn sớm nhất trước), số
  trên menu và **Lead tiếp** khi đã tới giờ. Chưa gửi email hay thông báo nhắc hẹn.
- **Nhật ký:** `callback` { from, to, status? } khi chỉ lịch đổi (`status` = đã gọi theo hẹn mà kết quả như cũ);
  `status-change` thêm `callBackFrom` / `callBackTo` khi lịch đổi theo trạng thái.
- Quay lại image trước migration `0019` vẫn chạy, trừ một chỗ: Lead đang có lịch không chuyển được sang Đã đăng ký /
  Không quan tâm / Mới (bản cũ không biết bỏ lịch, CHECK từ chối). Khi đó chạy `UPDATE leads SET call_back_at = NULL`.

### Lead mới tự hiện

Trang admin đang mở hỏi `/admin/lead/nhip` mỗi phút và ngay khi quay lại tab (`LeadPulseProvider`,
`components/admin/lead-pulse.tsx`). Câu trả lời chỉ có số Lead cần gọi và một mốc đổi khi có gì mới (`leadPulse`), không có
dữ liệu khách; đọc phiên mà không gia hạn (`peekAdminUser`). Có thay đổi thì số trên menu đổi ở mọi màn, còn **chỉ Tổng quan
và danh sách Lead** được tải lại (`router.refresh`): các màn khác có thể đang có chữ gõ dở. Hoãn tải lại khi đang mở hộp thoại,
đang ghi kết quả cuộc gọi, hoặc vừa chạm / cuộn / gõ trong 5 giây, để danh sách không xê dịch dưới ngón tay.

### Màn danh sách

- Dưới 1024px là danh sách để chạm (`LeadPhoneList`), Lead Mới hoặc có lịch hẹn có nút **Gọi**; từ 1024px là bảng (`LeadTable`). Lead Mới
  ghi "Chờ …", đỏ khi quá 24 giờ. Nguồn và khoảng ngày nằm trong "Thêm bộ lọc", tự mở khi đang dùng
  (`hasFoldedFilters`).
- Tab trạng thái kèm số đếm (số tính theo bộ lọc đang chọn); lọc Khoá quan tâm / Nguồn (giá trị lấy từ chính bảng
  `leads`), khoảng ngày nhận (giờ Việt Nam, tính cả hai đầu), ô tìm họ tên (không phân biệt dấu — `translate()`, không
  cần extension) hoặc một phần SĐT. Phân trang ở server, 50 dòng (`LEAD_PAGE_SIZE`).
- Mọi bộ lọc nằm trên query string (`lib/admin/lead-filters.ts`: `?trang-thai=&khoa=&nguon=&tu=&den=&q=&trang=`), nên
  link phân trang, tab và **Xuất CSV** luôn mang đúng bộ lọc đang xem.
- **Nhóm theo SĐT (D19):** mỗi lần gửi vẫn là một Lead riêng; dòng SĐT dưới tên ghi "N lần gửi" (đếm trên toàn bảng), bấm vào
  thì lọc mọi Lead của số đó. Lead có Lead khác **cùng SĐT gửi trước đó chưa tới 24 giờ** mang nhãn "Gửi lại trong 24
  giờ" (`LEAD_DUPLICATE_WINDOW_HOURS`); lần gửi đầu không mang nhãn.
- **Cột Sheet** đọc việc `lead.sheet` trong `outbox` (`dedupe_key = 'lead.sheet:<id>'`): Đã chép (`done`) / Đang chờ
  (`pending`, kể cả đang thử lại) / Lỗi (`dead`). Máy chủ chưa cấu hình Sheet thì đầu trang có một dòng
  giải thích. Cột và dòng này chỉ có từ 1024px.

### Trang một Lead

Thông tin khách gửi + Nguồn + `policy_version` + `consent_shown_at` (bằng chứng đồng ý, D22); cảnh báo gửi lại; đổi
trạng thái (`status-change` {from, to}): **lưu ngay khi chọn**, có Hoàn tác, gửi kèm trạng thái đang thấy nên người khác
vừa đổi thì bị từ chối; ghi chú của Tư vấn viên (`note` {note}; lưu đè bản người khác vừa sửa bị từ chối; rời trang khi
chưa lưu thì hỏi trước, hết phiên thì báo tại chỗ và giữ chữ); **Lead tiếp** dẫn sang Lead đã tới giờ hẹn, rồi Lead Mới chờ lâu nhất
(`nextWaitingLead`); **Chép sang Google Sheet**: trạng thái, số lần thử, lỗi gần nhất (không chứa dữ liệu khách), nút **Gửi
lại sang Sheet** khi Lỗi (`sheet-retry`: việc về `pending`, `attempts = 0`, chạy ngay — worker nhận ở lượt kế); các
Lead khác cùng SĐT; **Lịch sử** (audit_log `entity_type = 'lead'`).

### Xuất CSV

`/admin/lead/xuat-csv?<cùng query string>` (Route Handler, kiểm phiên + `leads.manage`, `Cache-Control: no-store`).
UTF-8 có BOM + CRLF để Excel mở đúng tiếng Việt; mọi ô trong ngoặc kép; ô bắt đầu bằng `=`, `+`, `-`, `@`, tab, CR được
thêm `'` (chống chèn công thức, cùng luật với `toSheetCell`). Tối đa `LEAD_EXPORT_MAX` dòng. Excel mở thẳng file có thể
bỏ số 0 đầu SĐT; cần giữ thì mở bằng **Data › From Text/CSV** và chọn kiểu Text cho cột Số điện thoại.

**Mỗi lần xuất vào Nhật ký hoạt động** (#199): `exportLeads(db, actor, filters)` đọc xong thì ghi một dòng `audit_log`
`action = 'export'`, `entity_type = 'lead'`, **`entity_id` NULL** (thao tác hàng loạt, không thuộc Lead nào),
`entity_label = "Xuất CSV Lead (N dòng)"`, `detail = { count, filters }` (`leadExportDetail`). Route chỉ gọi tới sau khi
kiểm quyền, nên lần bị chặn không ghi gì. `detail.filters` chỉ có bộ lọc không định danh — trạng thái, khoá, nguồn, ngày
từ / đến — và `search: true` khi có ô tìm: **chuỗi `?q=` (họ tên / SĐT) không bao giờ được ghi**. Dòng này không hiện ở
Lịch sử của Lead nào.

### Dùng lại (Tổng quan #172, email báo Lead #170)

`lib/admin/leads.ts` (không `server-only`, có `pnpm test:db`): `countLeadsByStatus(db, filters?)`, `listLeads(db,
filters, page)`, `getLead(db, id)`, `leadFilterOptions`, `exportLeads`; ghi: `setLeadProgress`, `saveLeadNote`,
`retryLeadSheet`. Bộ lọc thuần: `lib/admin/lead-filters.ts`; CSV thuần: `lib/admin/lead-csv.ts`.

### Email báo Lead mới (#170)

Worker nền gửi cho Tư vấn viên một thư mỗi Lead mới, tối đa một thư / SĐT / 24 giờ (D19), qua outbox (`lead.email`,
lỗi → thử lại). Người nhận: `LEAD_NOTIFY_EMAILS` nếu đặt (O8 chưa chốt), không thì mọi người dùng có `leads.manage`
dùng được. Thư chỉ có khoá học, Nguồn, lúc nhận, SĐT che bớt và link sang trang Lead — họ tên, SĐT đầy đủ chỉ xem sau
khi đăng nhập. Code: `lib/lead-email.ts` (topic, luật 24 giờ), `lib/db/leads.ts` (ghi cùng Lead),
`lib/admin/lead-email.ts` (người nhận, mẫu thư, handler). Vận hành: `docs/ops/outbox.md` → Email báo Lead mới.

### Dữ liệu cá nhân

- Không `console.*` nội dung Lead ở màn này; lỗi trả về là câu cố định (`LEAD_CHANGE_ERRORS`).
- `/admin*` có noindex (meta + `X-Robots-Tag`), file CSV cũng có `X-Robots-Tag`. Tên Lead không đặt vào `<title>`.
- Sentry (`lib/sentry-scrub.ts`): giá trị `?q=` (ô tìm họ tên / SĐT) luôn bị thay, khoá `note` / `ghi_chu` bị thay.
- `audit_log.entity_label` của Lead là họ tên và `detail` có ghi chú: **xoá Lead** (hết hạn lưu O7, hoặc theo yêu cầu
  khách) phải xoá luôn các dòng `audit_log` có `entity_type = 'lead'` và `entity_id` của nó. Dòng Xuất CSV
  (`action = 'export'`, `entity_id` NULL, #199) không thuộc Lead nào nên **không** bị xoá theo — và không chứa dữ liệu
  cá nhân (chỉ bộ lọc không định danh + số dòng), nên giữ lại được.

### Chưa làm

- Phân Lead cho từng Tư vấn viên (O6 vế hai chưa trả lời), xoá Lead theo yêu cầu khách / hết hạn lưu (O7).

## Tổng quan và Nhật ký hoạt động (#172)

### Tổng quan (`/admin`)

Hẹn gọi lại hôm nay (chỉ khi có hẹn) và Lead chờ gọi đứng đầu (cả trên điện thoại), Lead 30 ngày, ba lối tắt (Thêm khoá học, Viết bài, Tải ảnh — cần
`content.edit`), Đợt sắp hết hạn, Nháp đang dở. Mỗi khối dữ liệu một hàm đọc ở `lib/admin/overview.ts` (`pnpm test:db`: `overview.db.test.ts`). Trang chỉ
**gọi** khối người dùng có quyền — không chỉ ẩn: khối không có quyền thì không đọc DB.

| Khối | Quyền | Dữ liệu | Link |
|---|---|---|---|
| Hẹn gọi lại hôm nay | `leads.manage` | `dueCallbacks`: Lead có lịch tới hết hôm nay (giờ Việt Nam), kể cả quá hẹn, sớm nhất trước, 5 dòng; đỏ khi đã tới giờ | từng Lead; `/admin/lead?trang-thai=hen-goi-lai` |
| Lead chờ gọi | `leads.manage` | `waitingLeads`: số Lead trạng thái Mới + 5 Lead **chờ lâu nhất**, gọi và ghi kết quả tại chỗ (`LeadCall`) | từng Lead; `/admin/lead?trang-thai=moi` |
| Lead 30 ngày | `leads.manage` | `leadCountsByDay` (gộp theo ngày giờ Việt Nam, mọi trạng thái) → `leadTrend` (`lib/admin/lead-trend.ts`): đủ 30 ngày kể cả ngày bằng 0, 7 ngày gần nhất (tính cả hôm nay) so với 7 ngày trước đó | — |
| Nháp đang dở | `content.edit` | `pendingDrafts`: mọi dòng `drafts` (của mọi người), lưu gần nhất trước; badge Nháp (chưa từng xuất bản) / Có thay đổi | trang sửa của mục |
| Đợt sắp hết hạn đăng ký | `content.edit` | `closingCohorts`: Đợt đang tuyển (bản trên site, bỏ khoá Ngừng tuyển) có hạn đăng ký trong `DEADLINE_WINDOW_DAYS` (14) ngày tới — tính bằng đúng `currentCohort` / `registrationDeadline` của site, "hôm nay" giờ Việt Nam | trang sửa khoá; "Xem mọi khoá học"; đỏ khi còn `URGENT_DAYS` (7) ngày trở xuống |

### Nhật ký hoạt động (`/admin/nhat-ky-hoat-dong`)

Chỉ Quản trị viên: quyền `audit.view` (sidebar ẩn với Biên tập viên; trang gọi `requirePermission("audit.view")`, gõ URL
thì về Tổng quan kèm "không đủ quyền"). Chỉ đọc `audit_log`, mới nhất trước, 50 dòng một trang; lọc theo **người làm**
(`?nguoi=<id người dùng>`) và **loại nội dung** (`?loai=<entity_type>`), giữ khi phân trang (`lib/admin/activity.ts`).
Đổi ô lọc là áp dụng ngay. Dòng nhóm theo ngày giờ Việt Nam, cột: Lúc · Hoạt động (hành động + tên mục, bấm cả dòng để mở
trang của mục trừ khi đã xoá; dòng phụ: loại, chi tiết — các trường đổi theo nhãn của form, vai trò cũ → mới, trạng thái
Lead…) · Người làm (tên lúc làm — đọc được cả khi tài khoản đã xoá; điện thoại xuống dưới hoạt động).

`audit_log.entity_id` được phép NULL (migration `0017`, #199) cho thao tác hàng loạt không thuộc mục nào — hiện chỉ có
**Xuất CSV Lead**: "Xuất CSV Lead (N dòng)" không link, dòng phụ là bộ lọc
("Trạng thái: Đã liên hệ; Nguồn: …; Từ 01/12/2026 đến 31/12/2026; Có tìm theo từ khoá", hoặc "Toàn bộ Lead (không
lọc)"). Mọi chỗ đọc `entity_id` phải chịu được NULL: `activityHref` trả `null`; Lịch sử của một mục lọc
`entity_id = <id>` nên không bao giờ gặp dòng NULL.

Ghi vào nhật ký (không đổi gì ở #172): Xuất bản / Khôi phục / Xoá của mọi loại mục Nháp–Xuất bản, Thư viện ảnh (tải lên,
sửa alt, xoá), Người dùng (mời, gửi lại lời mời, đổi vai trò, khoá / mở khoá), Lead (đổi trạng thái, ghi chú, gửi lại
sang Sheet, Xuất CSV — #199). **Lưu nháp không ghi** — khách chưa thấy gì; nháp đang dở xem ở Tổng quan.

**Thêm loại mục / loại nhật ký mới** (vd Nhật ký lớp học #167, Cài đặt site #169): thêm một dòng vào `ACTIVITY_TYPES`
(`lib/admin/activity-types.ts`: tên loại, khu admin, nhãn trường `…_FIELDS`); hành động mới thì thêm nhãn vào
`ACTION_LABELS` và (nếu `detail` có gì đáng đọc) một nhánh trong `activityDetail`. `activity-types.test.ts` báo thiếu
cho mọi loại trong `ENTITIES`. Loại chưa khai báo vẫn hiện (tên mã, không link), không làm vỡ trang.

Dữ liệu cá nhân: dòng Lead có họ tên (`entity_label`) và ghi chú (`detail`) — vì vậy màn này chỉ dành cho Quản trị viên.

E2E: `e2e/admin-overview.spec.ts` (Lưu nháp Trường mới → Tổng quan → Xuất bản → Tổng quan → Nhật ký, lọc; xoá ở cuối);
dòng Xuất CSV: `e2e/admin-leads.spec.ts`;
Biên tập viên bị chặn: `e2e/admin-users.spec.ts`.
