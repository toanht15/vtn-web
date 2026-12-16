# Database — Postgres 17 + Drizzle

Schema nội dung của site (issue #127, plan §6). **Hiện site vẫn đọc từ `lib/data`**; chuyển sang đọc DB là việc của #128/#129. Bảng cho bản nháp, lịch sử, media, Lead, người dùng làm ở các issue sau.

## Code

| File | Vai trò |
|---|---|
| `lib/db/schema.ts` | Schema Drizzle — **nguồn sự thật** của cấu trúc bảng |
| `lib/db/migrations/` | Migration SQL do `pnpm db:generate` sinh + migration viết tay (trigger). **Commit cùng schema.** Không sửa migration đã merge — thêm migration mới |
| `lib/db/migrate.ts` | `runMigrations(db)` — chạy migration chưa chạy (bảng theo dõi `drizzle.__drizzle_migrations`) |
| `lib/db/content.ts` | `ContentSnapshot` + `contentFromFiles()` — toàn bộ nội dung `lib/data` trong một object |
| `lib/db/seed.ts` | `seedContent(db, snapshot)` — ghi snapshot vào DB trong một transaction |
| `lib/db/read-content.ts` | `readContent(db)` — đọc DB ra lại đúng hình dạng `ContentSnapshot` (kiểu trong `lib/types.ts`) |
| `lib/db/client.ts` | `createDb(url)`, `databaseUrlFromEnv()` |
| `lib/db/server.ts` | `getServerDb()` — một pool dùng chung cho Route Handler; `null` khi không có `DATABASE_URL` |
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

CI (`.github/workflows/ci.yml`) có service `postgres:17-alpine`, chạy `pnpm db:check` + `pnpm db:generate` (đỏ nếu schema đổi mà chưa sinh migration) rồi `pnpm test:db`.

**Migration trong Docker (#134):** image không có `tsx`, nên Dockerfile gói `lib/db/scripts/migrate.ts` (kèm drizzle-orm + postgres) bằng esbuild thành `db/migrate.mjs`, đặt cạnh `db/migrations/`. Service `migrate` trong `compose.yaml` chạy nó rồi thoát; `app` chỉ lên sau khi `migrate` xong (`service_completed_successfully`). `infra/deploy.sh` chạy `docker compose run --rm migrate` trước khi đổi app, nên migration lỗi thì app đang chạy không bị đụng tới. Chạy tay: `docker compose run --rm migrate`. Seed không có trong image (chỉ dùng cho dev/test).

## Sơ đồ bảng

```
categories ───┐
              ├──< courses ──< cohorts
universities ─┘       │           │
                      │  RESTRICT │ RESTRICT, FK ghép (course_id, cohort_id)
                      ├──────────< class_journal_entries ──< class_journal_photos
                      └──────────< student_reviews

blog_categories ──< blog_posts ──< blog_post_hashtags >── hashtags

headbanner_slides (theo trang)   career_banners (placement)   class_profile_stats
site_settings (1 dòng)   social_links   faqs   partner_badges   legal_documents

rate_limits (hệ thống, không phải nội dung — seed không đụng)
```

## Quy ước & ràng buộc

- Mỗi bảng có `id` uuid nội bộ; ID công khai vẫn là `slug` (ADR-0006), `UNIQUE` + `CHECK` kebab-case. Field `id` trong `lib/types` (Category, University, BlogCategory, SocialLink, HeadbannerSlide) nằm ở cột `slug`.
- `position` giữ thứ tự như trong file (thứ tự hiện trên site). Ngày là `date` ↔ chuỗi `YYYY-MM-DD`.
- **Ngừng tuyển:** `courses.status` (`dang_tuyen` / `ngung_tuyen`, mặc định `dang_tuyen`). Khoá ngừng tuyển không được là khoá đại diện (`CHECK`). Seed không ghi đè trạng thái đã đặt trong DB.
- **Khoá đại diện:** partial unique index `courses_one_featured_per_category` trên `category_id WHERE featured` → tối đa 1 khoá đại diện / danh mục.
- **Không xoá được khoá còn bị trỏ tới:** `class_journal_entries.course_id`, `student_reviews.course_id` → `courses` `ON DELETE RESTRICT`. Danh mục / trường / chuyên mục blog còn khoá / bài cũng không xoá được. Khoá không còn gì trỏ tới thì xoá được, đợt xoá theo (`cohorts` `ON DELETE CASCADE`).
- **Nhật ký / cảm nhận phải trỏ tới khoá + đợt có thật, và đợt phải thuộc đúng khoá đó:** khoá ngoại ghép `(course_id, cohort_id)` → `cohorts(course_id, id)`, `RESTRICT` — không xoá được đợt còn nhật ký.
- **Đợt:** `UNIQUE (course_id, code)`, `session_count > 0`.
- **Ưu đãi:** `hot_offer` chỉ cho bài thuộc chuyên mục `uu-dai` — trigger trong `0001_blog_hot_offer_only_uu_dai.sql` (CHECK không nhìn sang bảng khác được).
- **Banner nghề nghiệp:** `CHECK` mỗi chế độ có đúng bộ field của nó (`text`: nhãn + tiêu đề; `image`: alt), cỡ chữ 70–140%.
- **Cài đặt site:** đúng một dòng (`id = 1`).
- **Rate-limit (#130):** `rate_limits` khoá chính `(scope, window_start, key)`, `key` là mã băm IP (không lưu IP thô). Mỗi lượt đếm là một upsert `hits + 1`; cùng lúc xoá mọi dòng (mọi scope) đã quá `expires_at`, nên bảng chỉ giữ cửa sổ còn hiệu lực. Không có request nào thì không có lệnh xoá, nhưng khi đó bảng cũng không lớn thêm. `key` là SHA-256 của IP (không có khoá bí mật): chỉ là bút danh hoá, không phải ẩn danh. Ngưỡng đặt bằng env `CHAT_RATE_LIMIT_*` / `LEAD_RATE_LIMIT_*` (`.env.example`). Bảng chưa có (chưa migrate) hoặc DB lỗi → rate-limit cho qua và log `[rate-limit]`, không chặn khách.

## Seed

`pnpm db:seed` đồng bộ file → DB trong một transaction:
- Mục có khoá tự nhiên (slug, `(khoá, mã đợt)`, `(trang, slug)` của headbanner) → **upsert**: chạy lại không nhân đôi, giữ nguyên uuid nên nhật ký vẫn trỏ đúng đợt.
- Danh sách không có khoá tự nhiên (FAQ, đối tác, số liệu lớp, cảm nhận học viên, ảnh nhật ký, hashtag của bài) → **thay toàn bộ**.
- Mục chỉ có trong DB (không có trong file) được giữ nguyên.

Seed **ghi đè** nội dung bằng dữ liệu file: chỉ dùng cho DB dev/test hoặc staging mới dựng. Script từ chối chạy khi `APP_ENV=production` (D6: production là nguồn nội dung thật).

## Đổi schema

1. Sửa `lib/db/schema.ts`.
2. `pnpm db:generate --name <mô-tả>` → kiểm tra file SQL sinh ra. Cần trigger/SQL tay: `pnpm db:generate --custom --name <mô-tả>` rồi viết SQL.
3. Cập nhật `seed.ts` / `read-content.ts` nếu đổi cột nội dung; `pnpm test:db`.
4. Theo plan §10: migration "mở rộng trước, thu hẹp sau" để image cũ vẫn chạy trên schema mới. Mỗi PR có migration ghi rõ cách rollback.
