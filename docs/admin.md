# Trang quản trị — đăng nhập (#155), Nháp / Xuất bản (#161), Thư viện ảnh (#162)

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
| Luồng `saveDraft` / `publish` / `remove` | `lib/admin-kit/publishing/workflow.ts` | Không phụ thuộc ORM/Next; test trong bộ nhớ: `workflow.test.ts` |
| Kiểu `EntityDefinition`, `PublishingStore` | `lib/admin-kit/publishing/types.ts` | Một loại mục = một `EntityDefinition` |
| Hook form `useDraftForm` | `lib/admin-kit/publishing/use-draft-form.ts` | Giá trị đang sửa, 4 câu trạng thái, lỗi theo trường, gọi action |
| `ActionBar`, `PublishDialog`, `ConflictDialog`, `LeaveGuard`, `FormTabs` | `lib/admin-kit/ui/` | Câu chữ ở `lib/admin-kit/publishing/messages.ts` |
| Store Drizzle (drafts / revisions / audit_log) | `lib/admin/publishing-store.ts` | |
| Server Action `saveDraftAction` / `publishAction` / `deleteAction` | `lib/admin/publishing-actions.ts` | Tự `requireAdminUser()`, `updateTag` sau khi commit |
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
   khai `fields` để tab có lỗi được đánh dấu đỏ và Xuất bản lỗi tự chuyển tới tab đó.
5. **Route** `app/(admin)/admin/(khung)/<khu>/{page.tsx,[id]/page.tsx,moi/page.tsx}` theo mẫu
   `danh-muc/`: danh sách dùng `listRows` + `filterList` + `ListHeader` / `StatusTabs` / `ListTable`; trang sửa
   dùng `loadEditState`; `moi` cấp `randomUUID()`. Thêm đường dẫn vào `ADMIN_SECTIONS` và mục sidebar vào
   `ADMIN_NAV` đúng thứ tự plan §7.1 (`roles` nếu khu bị giới hạn vai trò).
6. E2E theo mẫu `e2e/admin-publishing.spec.ts` (trả dữ liệu về như cũ ở cuối test).

Trạng thái riêng (Ngừng tuyển, Gỡ xuống) đã có nhãn ở `lib/admin/status.ts` / `StatusBadge`; thêm tab lọc
bằng prop `filters` của `StatusTabs`.

### Chưa làm ở #161

- **Xem trước** (`draftMode`) và tab **Lịch sử** + Khôi phục: #163. Nút Xem trước hiện mờ kèm lời giải thích
  (`ActionBar` nhận `preview={{ onClick }}` khi có).
- `LeaveGuard` bắt click link và form `data-leave-guard` (Đăng xuất) + `beforeunload`; nút Back của trình
  duyệt chưa chặn được (App Router chưa có API).
- Đổi thứ tự Danh mục / Trường (kéo thả `position`): mục mới đứng cuối.
- Trường (University) hiện chưa hiện trên trang nào của site — chỉ vào tri thức của Trợ lý tư vấn AI — nên
  E2E kiểm "site đổi ngay" bằng thanh danh mục `/khoa-hoc` (Danh mục); Trường được kiểm ở DB (`pnpm test:db`).

## Thư viện ảnh (#162)

Màn `/admin/thu-vien-anh`: lưới ảnh, tìm theo tên file / alt, chọn một cỡ để đánh dấu ảnh sai tỉ lệ, trang
chi tiết (các cỡ đã nén, alt mặc định, "Hợp với chỗ nào", "Đang dùng ở", Vùng nguy hiểm). Ảnh đang được dùng
không xoá được; hộp báo lỗi liệt kê nơi dùng kèm link.

### Luồng upload

`uploadMediaAction` (Server Action, `requireAdminUser()`) → `processImage` (`lib/admin-kit/media/process.ts`):
đọc nội dung để biết có phải ảnh (không tin tên file / MIME), chỉ nhận **JPG, PNG, WebP, AVIF**, tối đa
**10 MB** và **40 triệu điểm ảnh**, xoay theo EXIF, bỏ metadata (GPS…) → sinh **AVIF + WebP** ở 480 / 960 /
1440 / 1920 px (không phóng to quá ảnh gốc) → ghi lên lớp lưu trữ dưới khoá `<id>/<rộng>w.<định dạng>` →
dòng `media` + `audit_log` (`upload`). Ghi DB lỗi thì xoá file vừa ghi. File gốc không được giữ.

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

- `media` (migration `0006_media`): `key`, tên file, định dạng + dung lượng gốc, `width`/`height`, `variants`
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
   Map lỗi khoá ngoại `MEDIA_USAGE_FK` trong `dbErrorToFields` ("Ảnh này vừa bị xoá khỏi Thư viện ảnh. Chọn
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
