# Database — Postgres 17 + Drizzle

Schema nội dung của site (issue #127, plan §6). **Site đọc toàn bộ nội dung từ DB**: Khoá học, Đợt, Danh mục, Trường (#128); Bài viết, Nhật ký lớp học, Cảm nhận học viên, banner, cài đặt site, văn bản pháp lý (#129). `lib/data` chỉ còn là nguồn seed cho dev/test/staging mới dựng. Menu chính (`navItems`) và `siteUrl` là cấu hình code, nằm ở `lib/site-config.ts`, không có trong DB. Bảng cho bản nháp, lịch sử, media, Lead, người dùng làm ở các issue sau.

## Code

| File | Vai trò |
|---|---|
| `lib/db/schema.ts` | Schema Drizzle — **nguồn sự thật** của cấu trúc bảng |
| `lib/db/migrations/` | Migration SQL do `pnpm db:generate` sinh + migration viết tay (trigger). **Commit cùng schema.** Không sửa migration đã merge — thêm migration mới |
| `lib/db/migrate.ts` | `runMigrations(db)` — chạy migration chưa chạy (bảng theo dõi `drizzle.__drizzle_migrations`) |
| `lib/db/content.ts` | `ContentSnapshot` + `contentFromFiles()` — toàn bộ nội dung `lib/data` trong một object |
| `lib/db/seed.ts` | `seedContent(db, snapshot)` — ghi snapshot vào DB trong một transaction |
| `lib/db/read-content.ts` | `readContent(db)` — đọc DB ra lại đúng hình dạng `ContentSnapshot` (kiểu trong `lib/types.ts`); `readCatalog(db)` — Khoá học đang tuyển (`courses`) + khoá Ngừng tuyển tách riêng (`stoppedCourses`, chỉ cho `/khoa-hoc/[slug]`) + Đợt + Danh mục + Trường + tên mọi khoá, cho site |
| `lib/db/client.ts` | `createDb(url)`, `databaseUrlFromEnv()` |
| `lib/db/server.ts` | `getServerDb()` — một pool dùng chung cho Route Handler; `null` khi không có `DATABASE_URL`. `getContentDb()` — cùng pool cho nội dung site, ghép URL từ `POSTGRES_*` nếu thiếu `DATABASE_URL`, không bao giờ `null` |
| `lib/content.ts` | Lớp đọc nội dung của site (`server-only`): mỗi hàm `read…` bọc `unstable_cache` với tag riêng — `getCatalog()`, `getBlog()`, `getClassJournal()`, và (nội bộ) banner, cài đặt, pháp lý |
| `lib/content-tags.ts` | `CONTENT_TAGS`, `CONTENT_REVALIDATE_SECONDS` — xem [Cache theo tag](#site-đọc-db-cache-theo-tag) |
| `lib/db/rate-limit.ts` | `hitRateLimit(db, hit)` — bộ đếm rate-limit trên bảng `rate_limits` (#130) |
| `lib/db/*.db.test.ts` | Test trên Postgres thật (`pnpm test:db`) |

## Lệnh

```bash
docker compose -f compose.yaml -f compose.dev.yaml up -d db   # Postgres của compose, mở ở 127.0.0.1:5432
pnpm db:migrate   # chạy migration
pnpm db:seed      # ghi nội dung lib/data vào DB (chạy lại được)
pnpm test:db      # test schema + seed, tự tạo/xoá database tạm
pnpm db:generate  # sau khi sửa schema.ts: sinh migration mới, rồi commit
pnpm db:check     # kiểm tra thư mục migration nhất quán
```

`pnpm db:*` đọc `.env`. Có `DATABASE_URL` thì dùng; không có thì ghép từ `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` trỏ vào `localhost:${POSTGRES_HOST_PORT:-5432}`. Máy đã có Postgres khác chiếm 5432 thì đặt `POSTGRES_HOST_PORT=55432` trong `.env`. `compose.dev.yaml` chỉ dùng trên máy dev; staging/production không mở cổng DB.

`pnpm test:db` dùng server của `TEST_DATABASE_URL` (không có thì như trên), tạo database `vtn_test_<ngẫu nhiên>`, chạy hết rồi xoá, nên không đụng dữ liệu dev. User cần quyền `CREATEDB` (user của compose là superuser). `pnpm test` không chạy file `*.db.test.ts`.

CI (`.github/workflows/ci.yml`) có service `postgres:17-alpine`, chạy `pnpm db:check` + `pnpm db:generate` (đỏ nếu schema đổi mà chưa sinh migration), `pnpm test:db`, rồi migrate + seed database `vtn_ci` cho E2E.

**Migration trong Docker (#134):** image không có `tsx`, nên Dockerfile gói `lib/db/scripts/migrate.ts` (kèm drizzle-orm + postgres) bằng esbuild thành `db/migrate.mjs`, đặt cạnh `db/migrations/` (seed cũng vậy: `db/seed.mjs`, xem [Seed](#seed)). Service `migrate` trong `compose.yaml` chạy nó rồi thoát; `app` chỉ lên sau khi `migrate` xong (`service_completed_successfully`). `infra/deploy.sh` chạy `docker compose run --rm migrate` trước khi đổi app, nên migration lỗi thì app đang chạy không bị đụng tới. Chạy tay: `docker compose run --rm migrate`.

## Site đọc DB, cache theo tag

Quyết định và lý do: [ADR-0012](adr/0012-site-renders-per-request-with-tagged-data-cache.md). Tóm tắt:

- **Render theo request.** `app/layout.tsx` đặt `dynamic = "force-dynamic"`: `next build` (CI, Docker builder) không có DB, nên không trang nào được prerender lúc build. Build vì vậy không cần DB.
- **Dữ liệu cache theo tag.** Mỗi phần nội dung một hàm đọc trong `lib/db/read-content.ts`, được `lib/content.ts` bọc bằng `unstable_cache` với một tag trong `CONTENT_TAGS`:

  | Tag | Hàm đọc | Gồm |
  |---|---|---|
  | `content:courses` | `readCatalog` | Khoá học (đang tuyển; khoá Ngừng tuyển ở `stoppedCourses`) + Đợt, Danh mục, Trường; `courseTitles` của mọi khoá |
  | `content:blog` | `readBlog` | Danh mục bài viết, Bài viết, hashtag |
  | `content:journal` | `readClassJournal` | Nhật ký lớp học + ảnh, Cảm nhận học viên, số liệu hồ sơ lớp |
  | `content:banners` | `readBanners` | Headbanner mọi trang, Banner nghề nghiệp |
  | `content:settings` | `readSiteSettings` | Thông tin công ty, mạng xã hội, FAQ, huy hiệu đối tác |
  | `content:legal` | `readLegalDocuments` | Chính sách bảo mật, Điều khoản sử dụng |
  | `content:redirects` | `readRedirects` (`lib/db/redirects.ts`) | Chuyển hướng từ đường dẫn cũ khi đổi slug (#165) |

  `readContent` (test seed) ghép đúng các hàm này, nên `pnpm test:db` kiểm chính đường đọc của site. Các trang, sitemap và `/api/chat` dùng bản cache (Data Cache của Next, ghi ở `.next/cache/fetch-cache` trong container), không query DB mỗi request. Mỗi bundle (trang / Route Handler) giữ một mục cache riêng, cùng tag.
- **Làm mới theo tag.** Sau khi ghi DB (Xuất bản ở Trang quản trị, sau này), code server gọi `revalidateTag(CONTENT_TAGS.courses, "max")` — hoặc `updateTag(CONTENT_TAGS.courses)` trong Server Action để người sửa thấy ngay. Request kế tiếp đọc lại DB; phần nội dung khác giữ cache. Chưa có Trang quản trị: dữ liệu cũ quá `CONTENT_REVALIDATE_SECONDS` (300 giây) thì tự đọc lại ở nền, nên sửa DB bằng tay trên staging hiện ra sau tối đa ~5 phút (hoặc restart app).
- **Xem trước không chạm cache (#163).** Khi Next `draftMode` bật (người sửa bấm Xem trước trong Trang quản trị), `cachedRead` đọc thẳng DB rồi chồng nháp (`drafts`) lên, không đọc cũng không ghi Data Cache — khách không bao giờ nhận bản có nháp. Test: `lib/content.test.ts`; cách chồng nháp: `lib/db/draft-overlay.ts`.
- **Route có slug** (`/blog/[slug]`, `/lop-hoc-thuc-te/[slug]`) không có `generateStaticParams` / `dynamicParams = false`: chúng chạy lúc build (không có DB) và sẽ chốt danh sách slug tới lần deploy sau. Slug không có trong DB → `notFound()` → HTTP 404 (E2E `pages.spec.ts` kiểm). Riêng `/khoa-hoc/[slug]` và `/blog/[slug]`: trước khi 404, trang tra bảng `redirects` (`getRedirect`) — slug cũ của mục đã đổi đường dẫn thì `permanentRedirect` (308) sang đường dẫn hiện tại (#165). `app/sitemap.ts` đặt `dynamic = "force-dynamic"` vì route này không nằm dưới layout.
- **Ngừng tuyển** (`courses.status = 'ngung_tuyen'`): `readCatalog` chuyển khoá từ `courses` sang `stoppedCourses`, nên khoá rời thanh danh mục, `/khoa-hoc`, slider liên quan, Ô tìm kiếm, tri thức Trợ lý và sitemap; trang riêng `/khoa-hoc/<slug>` vẫn mở, ghi rõ đã ngừng tuyển (ADR-0011, #156). Tên khoá vẫn có trong `courseTitles` cho Nhật ký lớp học / Cảm nhận học viên. Test: `lib/db/catalog.db.test.ts`.
- **DB không truy cập được:** cache còn → site vẫn phục vụ bản đang có (đọc lại ở nền lỗi thì giữ bản cũ). Cache trống (container vừa khởi động) → trang trả 500 và lỗi lên Sentry; `/api/chat` trả 500, khung chat hiện câu fallback. `/api/health` chạy `select 1`, DB không trả lời thì trả 503 (container unhealthy); smoke của `infra/deploy.sh` cũng mở `/` và `/khoa-hoc`, nên deploy lên DB hỏng sẽ tự quay về.
- **Máy dev / E2E** cần DB đã migrate + seed (`pnpm db:migrate && pnpm db:seed`). `playwright.config.ts` xoá `.next/cache/fetch-cache` trước mỗi lượt để không đọc dữ liệu cache của lần trước. CI seed DB `vtn_ci` của service postgres trước E2E; `docker.yml` seed bằng `node db/seed.mjs` trong image rồi kiểm tra `/khoa-hoc` có khoá.

## Sơ đồ bảng

```
categories ───┐
              ├──< courses ──< cohorts
universities ─┘       │           │
                      │  RESTRICT │ RESTRICT, FK ghép (course_id, cohort_id)
                      ├──────────< class_journal_entries ──< class_journal_photos
                      └──────────< student_reviews

blog_categories ──< blog_posts ──< blog_post_hashtags >── hashtags

headbanner_pages + headbanner_slides (theo trang)   career_banners (placement)   class_profile_stats
site_settings (1 dòng)   social_links   faqs   partner_badges   legal_documents

rate_limits (hệ thống, không phải nội dung — seed không đụng)
drafts   revisions   audit_log   (Nháp / Xuất bản của Trang quản trị — seed không đụng)
redirects   (đường dẫn cũ → đường dẫn hiện tại khi đổi slug, #165 — seed không đụng)
```

### Đăng nhập Trang quản trị (#155)

`users` (+ `role` enum `user_role`: `admin` / `editor`), `sessions`, `accounts` (mật khẩu băm ở `password`,
`provider_id = 'credential'`), `verifications` — mô hình của Better Auth, tên số nhiều (`usePlural`). Seed
không đụng các bảng này. Xem `docs/admin.md`.

### Nháp / Xuất bản (#161, migration `0005_publishing`)

Bảng typed ở trên chỉ giữ **bản đang chạy** — site chỉ đọc từ đó. Trang quản trị ghi thêm:

- `drafts` — bản đang soạn, tối đa một nháp mỗi mục (`UNIQUE (entity_type, entity_id)`), `data` jsonb,
  `version` tăng mỗi lần lưu, `updated_by` → `users` (`SET NULL`).
- `revisions` — ảnh chụp `data` mỗi lần Xuất bản + `changed_fields` (text[]), `published_by`, `published_at`.
- `audit_log` — Nhật ký hoạt động: `actor_id` (`SET NULL`) + `actor_name` chụp lại, `action` (`publish`,
  `delete`…), `entity_type`, `entity_id`, `entity_label`, `detail` jsonb, `at`. `entity_id` NULL = thao tác hàng loạt
  không thuộc mục nào (Xuất CSV Lead, #199 — `docs/admin.md` → Lead → Xuất CSV).

`entity_type` là tên loại mục (`category`, `university`… — `lib/admin/entities`), `entity_id` là `id` uuid
của dòng bảng typed (mục mới được cấp id từ lần Lưu nháp đầu). Không có khoá ngoại sang bảng typed vì một
cột trỏ tới nhiều bảng; Xoá mục thì code xoá nháp cùng, revision / nhật ký giữ lại. Seed không đụng ba bảng
này — chạy lại `pnpm db:seed` (dev/staging) ghi đè bảng typed nhưng nháp vẫn còn. Cơ chế: `docs/admin.md`
→ Nháp / Xuất bản.

## Quy ước & ràng buộc

- Mỗi bảng có `id` uuid nội bộ; ID công khai vẫn là `slug` (ADR-0006), `UNIQUE` + `CHECK` kebab-case. Field `id` trong `lib/types` (Category, University, BlogCategory, SocialLink, HeadbannerSlide) nằm ở cột `slug`.
- `position` giữ thứ tự như trong file (thứ tự hiện trên site). Ngày là `date` ↔ chuỗi `YYYY-MM-DD`.
- **Ngừng tuyển:** `courses.status` (`dang_tuyen` / `ngung_tuyen`, mặc định `dang_tuyen`). Khoá ngừng tuyển không được là khoá đại diện (`CHECK`). Seed không ghi đè trạng thái đã đặt trong DB.
- **Khoá đại diện:** partial unique index `courses_one_featured_per_category` trên `category_id WHERE featured` → tối đa 1 khoá đại diện / danh mục.
- **Không xoá được khoá còn bị trỏ tới:** `class_journal_entries.course_id`, `student_reviews.course_id` → `courses` `ON DELETE RESTRICT`. Danh mục / trường / chuyên mục blog còn khoá / bài cũng không xoá được. Khoá không còn gì trỏ tới thì xoá được, đợt xoá theo (`cohorts` `ON DELETE CASCADE`).
- **Nhật ký / cảm nhận phải trỏ tới khoá + đợt có thật, và đợt phải thuộc đúng khoá đó:** khoá ngoại ghép `(course_id, cohort_id)` → `cohorts(course_id, id)`, `RESTRICT` — không xoá được đợt còn nhật ký.
- **Ảnh nhật ký (#167):** mỗi dòng `class_journal_photos` là ảnh tĩnh (`src`) **hoặc** ảnh Thư viện (`media_id`, FK `RESTRICT`), `CHECK class_journal_photos_source`; thứ tự = `position`.
- **Cảm nhận học viên chỉ đăng khi đã đồng ý (#167):** `CHECK student_reviews_consent_given` (`consent` phải `true`). Cảm nhận chưa được đồng ý chỉ nằm trong nháp (`drafts`).
- **Đợt:** `UNIQUE (course_id, code)`, `session_count > 0`.
- **Ưu đãi:** `hot_offer` chỉ cho bài thuộc chuyên mục `uu-dai` — trigger trong `0001_blog_hot_offer_only_uu_dai.sql` (CHECK không nhìn sang bảng khác được).
- **Banner nghề nghiệp:** `CHECK` mỗi chế độ có đúng bộ field của nó (`text`: nhãn + tiêu đề; `image`: alt), cỡ chữ 70–140%.
- **Ảnh banner (#168):** mỗi ảnh là đường dẫn ảnh tĩnh **hoặc** ảnh Thư viện (`*_media_id`, FK `RESTRICT`), `CHECK *_image_source`. Seed thay cả danh sách slide (Trang quản trị thêm/bỏ được) và bỏ `media_usages` của banner.
- **Cài đặt site:** đúng một dòng (`id = 1`).
- **Chuyển hướng (#165, migration `0013_redirects`):** `redirects` khoá chính `from_path`, `to_path`, `CHECK` không tự trỏ về mình và cả hai bắt đầu bằng `/`. Bảng luôn **rút gọn**: không `to_path` nào là `from_path` của dòng khác (không chuỗi, không vòng) — giữ bằng `syncRedirect` trong transaction Xuất bản, xem `docs/admin.md` → Đổi đường dẫn.
- **Rate-limit (#130):** `rate_limits` khoá chính `(scope, window_start, key)`, `key` là mã băm IP (không lưu IP thô). Mỗi lượt đếm là một upsert `hits + 1`; cùng lúc xoá mọi dòng (mọi scope) đã quá `expires_at`, nên bảng chỉ giữ cửa sổ còn hiệu lực. Không có request nào thì không có lệnh xoá, nhưng khi đó bảng cũng không lớn thêm. `key` là SHA-256 của IP (không có khoá bí mật): chỉ là bút danh hoá, không phải ẩn danh. Ngưỡng đặt bằng env `CHAT_RATE_LIMIT_*` / `LEAD_RATE_LIMIT_*` (`.env.example`). Bảng chưa có (chưa migrate) hoặc DB lỗi → rate-limit cho qua và log `[rate-limit]`, không chặn khách.

## Seed

`pnpm db:seed` đồng bộ file → DB trong một transaction:
- Mục có khoá tự nhiên (slug, `(khoá, mã đợt)`, `(trang, slug)` của headbanner) → **upsert**: chạy lại không nhân đôi, giữ nguyên uuid nên nhật ký vẫn trỏ đúng đợt.
- Danh sách không có khoá tự nhiên (FAQ, đối tác, số liệu lớp, cảm nhận học viên, ảnh nhật ký, hashtag của bài) → **thay toàn bộ**.
- Mục chỉ có trong DB (không có trong file) được giữ nguyên.

Seed **ghi đè** nội dung bằng dữ liệu file: chỉ dùng cho DB dev/test hoặc staging mới dựng. Script từ chối chạy khi `APP_ENV=production` (D6: production là nguồn nội dung thật).

Trong Docker, seed được gói thành `db/seed.mjs` (cùng cách với `db/migrate.mjs`): `docker compose run --rm migrate node db/seed.mjs`. Service `migrate` nhận `APP_ENV` từ `.env` nên chặn production vẫn có hiệu lực.

## Đổi schema

1. Sửa `lib/db/schema.ts`.
2. `pnpm db:generate --name <mô-tả>` → kiểm tra file SQL sinh ra. Cần trigger/SQL tay: `pnpm db:generate --custom --name <mô-tả>` rồi viết SQL.
3. Cập nhật `seed.ts` / `read-content.ts` nếu đổi cột nội dung; `pnpm test:db`.
4. Theo plan §10: migration "mở rộng trước, thu hẹp sau" để image cũ vẫn chạy trên schema mới. Mỗi PR có migration ghi rõ cách rollback.
