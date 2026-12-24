# AGENTS.md

Canonical guidance for AI coding agents working in this repository. (`CLAUDE.md` imports this file.)

## Commands

```bash
pnpm dev       # Start dev server (Next.js)
pnpm build     # Production build
pnpm start     # Run production server
pnpm lint      # ESLint check — fails on any warning (--max-warnings=0)
pnpm typecheck # next typegen + tsc --noEmit
pnpm test      # Vitest unit tests
pnpm test:e2e  # Playwright smoke E2E against the LAST `pnpm build` (starts its own `next start` on :3100 — port must be free; needs a migrated + seeded DB)
pnpm test:db   # Schema/seed tests on a REAL Postgres (creates + drops a temp database) — see docs/db.md
pnpm db:migrate / db:seed / db:generate / db:check   # Drizzle — see "Database" below
pnpm worker    # Worker nền xử lý bảng outbox (chép Lead sang Google Sheet) — docs/ops/outbox.md
pnpm images:avif # Xuất lại bản AVIF của ảnh tĩnh nặng (lib/static-avif.ts)
pnpm admin:create --email <email> --name "<tên>"     # Tạo Quản trị viên đầu tiên (idempotent) — docs/admin.md
```

Package manager is **pnpm** (v9.5.0). Do not use npm or yarn. Node version is pinned in `.nvmrc`.

`next-env.d.ts` is generated (by `next dev`, `next build` or `next typegen`) and is **not** tracked in git — don't commit it.

### E2E (Playwright)

Smoke tests live in `e2e/` (config: `playwright.config.ts`). They run against the production build, so always `pnpm build` first — otherwise you are testing stale code. The site reads courses from Postgres, so the test server needs a migrated + seeded DB (`DATABASE_URL`, or `POSTGRES_*` in `.env` — see Database); the config wipes `.next/cache/fetch-cache` first so no cached data from an earlier run leaks in. First time on a machine: `pnpm exec playwright install chromium`. Failures leave a trace + screenshot in `test-results/` (`pnpm exec playwright show-trace <trace.zip>`).

- Import `test`/`expect` from `e2e/fixtures.ts`, not `@playwright/test`. The fixture blocks every non-site host and **fails any test that reaches `/api/chat` or `/api/lead` without mocking it** with `page.route` — E2E never calls Gemini or Apps Script. The test server also runs with `GEMINI_API_KEY` / `LEAD_SHEET_WEBHOOK_URL` blanked.
- Turnstile is **on** in E2E with Cloudflare's public "always passes" test keys (set in `playwright.config.ts` → `webServer.env`, whatever `.env` says). The real script at `challenges.cloudflare.com` is never loaded: the fixture serves a fake `api.js` (`e2e/turnstile.ts`) that issues `e2eTurnstileToken(n)` — a new token after each reset. Assert the token a form sends via `TURNSTILE_FIELD` (`lib/turnstile-shared.ts`).
- Select by role / label / visible text (shared locators in `e2e/helpers.ts`), never by CSS class or DOM shape. Pull expected copy (titles, `LEAD_MESSAGES`, `fallbackText(companyInfo.hotline)`) from `lib/` instead of retyping it.
- `*.mobile.spec.ts` runs in the `mobile-375` project (375px, touch); everything else in `desktop`.
- `e2e/global-setup.ts` first **resets E2E data** (`e2e/reset-data.ts`, #200) so a run killed halfway never breaks the next one: it deletes what earlier runs left behind and re-runs the seed over the seeded rows. Data a spec creates must follow the convention there — slug containing `e2e`, cohort code `E2E…`, upload filename `e2e-…`, Lead name containing `E2E`, user email `e2e-…@vtn.test` — or it won't be cleaned. Because of the seed, E2E refuses `APP_ENV=production` and overwrites seed content in the DB it runs on (use a dedicated DB such as `vtn_<issue>` if you keep hand-made content in `vtn_web`).
- `e2e/global-setup.ts` then switches one course (`e2e/stopped-course.ts`) to Ngừng tuyển in the test DB and sets it back to Đang tuyển afterwards; don't use that course in other specs. The web server waits on `/api/health` (not a page) so nothing caches the catalog before that.
- Admin email flows (#160) read mail from **Mailpit** (`e2e/mailpit.ts`): run `docker compose -f compose.yaml -f compose.dev.yaml up -d db mailpit` locally; CI runs Mailpit as a service container.
- `E2E_PORT` overrides :3100 when another session's E2E already holds it.
- If you change a flow covered here (pages, Ô tìm kiếm, Trợ lý tư vấn AI, Popup "Nhận tư vấn ngay"), update its spec in the same PR.

### CI

Every pull request runs `.github/workflows/ci.yml`: lint → typecheck → test → migration drift check → DB test (Postgres 17 service) → build → migrate + seed `vtn_ci` → E2E. **A PR must have a green CI run before it is merged** — run the same commands locally before pushing (`pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e`, plus `pnpm test:db` when you touch `lib/db` or `lib/data`). When E2E fails in CI, download the `playwright-report` artifact for the trace and screenshots. Branch protection on `main` (require the "Lint · Typecheck · Test · Build" check — the job keeps this name even though it now runs E2E too) is turned on by the repo admin in GitHub settings; agents must not change repository settings.

## Architecture

This is a **Next.js 16 / React 19** marketing site for "Việt Tinh Nguyên" (VTN), an education company offering professional certification courses. The site is in Vietnamese.

**Stack:** Next.js App Router · TypeScript · Tailwind CSS v4 · shadcn/ui (new-york style) · Radix UI · Lucide icons

### Key directories

- `app/(admin)/admin/`, `lib/admin/`, `lib/admin-kit/`, `components/admin/` — Trang quản trị (#155; Người dùng, email, phân quyền #160 — email gửi qua `getMailer()`, dev dùng Mailpit trong `compose.dev.yaml`; E2E cần Mailpit chạy): Better Auth login, `/admin` gated by `proxy.ts` + `requireAdminUser()`, import boundaries enforced by ESLint (site never imports admin; `lib/admin-kit` knows nothing about VTN). Read **`docs/admin.md`** before touching it. Screens follow `docs/admin-ui.md`; Nháp / Xuất bản (#161: tables `drafts` / `revisions` / `audit_log`, `lib/admin-kit/publishing`, `components/admin/entity-editor.tsx`) is reused by every data-entry screen — `docs/admin.md` → Màn nhập liệu says how to add one.
- `app/admin-theme.css`, `lib/admin/theme.ts`, `lib/admin-kit/ui/`, `components/admin/{admin-theme,link-pending,page-header,list-page,entity-editor,live-tile,lead-call}.tsx` — Diện mạo admin (Mẫu D, [ADR-0013](docs/adr/0013-admin-theme-tokens-separate-from-site.md)): màu chỉ qua class `ad-*`, bốn theme lưu ở `users.admin_theme`; admin dùng Button / Input / Select / Dialog của `lib/admin-kit/ui`, **không** dùng `components/ui`. `lib/admin/theme.test.ts` chặn màu viết cứng và đo tương phản. Không thêm `loading.tsx` dưới `/admin` (mất thao tác trước hydrate, 404 thành 200) — khung chờ ở `PageContent`. docs/admin-ui.md §1, §7.
- `next.config.ts` → `headers()` (#224) — Header bảo mật: `nosniff` + `Referrer-Policy` cho mọi response, `/admin*` cấm nhúng iframe (`frame-ancestors 'none'`). Đừng nhúng trang admin vào iframe. docs/admin.md → Header bảo mật.
- `lib/admin-kit/media/`, `lib/admin/media*.ts`, `app/(admin)/admin/(khung)/thu-vien-anh/` — Thư viện ảnh (#162): upload → sharp (AVIF + WebP, nhiều cỡ) → `MediaStorage` (ổ đĩa local `MEDIA_DIR`; S3/R2 sau, đổi bằng `MEDIA_STORAGE`). Ảnh phục vụ ở `/media/<khoá>` (`app/(admin)/media/[...key]`); site vẽ bằng `MediaPicture` (`lib/media.ts`). Ảnh đang dùng (bảng `media_usages`, FK RESTRICT) không xoá được. Trường ảnh của form dùng `MediaField` — docs/admin.md → Thư viện ảnh.
- `app/(admin)/admin/(khung)/khoa-hoc/`, `lib/admin/entities/course*.ts`, `lib/db/course-entity.ts`, `components/admin/{course-form,cohort-table}.tsx` — Màn Khoá học + Đợt (#164): Đợt Xuất bản cùng khoá, Ngừng tuyển thay cho xoá, ảnh `courses.image_media_id`. Trường Markdown dùng `MarkdownEditor` (`lib/admin-kit/ui/markdown-editor.tsx`, Tiptap, vào/ra Markdown qua `lib/admin-kit/markdown/convert.ts`) — docs/admin.md → Khoá học, Trình soạn Markdown.
- `app/(admin)/admin/(khung)/bai-viet/`, `lib/admin/entities/blog-post*.ts`, `lib/db/blog-entity.ts`, `components/admin/{blog-post-form,hashtag-field}.tsx` — Màn Bài viết (#166): lọc theo chuyên mục, Markdown, ảnh Thư viện, hashtag, Ưu đãi hot chỉ ở `uu-dai` (schema + trigger DB), **Gỡ xuống** thay cho xoá (`blog_posts.status`; `readBlog` bỏ bài Gỡ xuống → rời /blog, sitemap, tìm kiếm, trang bài 404). docs/admin.md → Bài viết.
- `lib/db/redirects.ts` — Đổi slug → chuyển hướng (#165): Xuất bản Khoá học / Bài viết với slug mới gọi `syncRedirect` (bảng `redirects`, luôn rút gọn — không chuỗi, không vòng); `/khoa-hoc/[slug]`, `/blog/[slug]` tra `getRedirect` (`lib/content.ts`, tag `redirects`) trước `notFound()` → 308. docs/admin.md → Đổi đường dẫn.
- `app/(admin)/admin/(khung)/cai-dat/`, `lib/admin/entities/{site-settings,legal-document}*.ts`, `lib/db/settings-entities.ts`, `components/admin/{site-settings-forms,legal-document-form}.tsx` — Màn Cài đặt site + Pháp lý (#169): Thông tin công ty (hotline, email, Zalo, địa chỉ, pháp nhân / MST → footer, Liên hệ, popup Gọi lại, Trợ lý AI — #198), Mạng xã hội, FAQ (Huy hiệu đối tác ẩn khỏi admin từ #198: thiết kế không có chỗ hiện); trang Pháp lý chỉ Quản trị viên (`ENTITIES[…].permission = "legal.edit"`, Server Action kiểm quyền theo loại mục). Xuất bản đổi nội dung trang Pháp lý → `updated_at` = hôm nay (= `policy_version` của Lead, đọc từ bản đang chạy bằng `getPrivacyPolicyVersion`). docs/admin.md → Cài đặt site và Pháp lý.
- `app/(admin)/admin/(khung)/lop-hoc-thuc-te/`, `lib/admin/entities/{journal,review}*.ts`, `lib/db/journal-entities.ts`, `components/admin/{journal-form,review-form,photo-album-field,course-cohort-fields}.tsx` — Màn Lớp học thực tế (#167, #197): Nhật ký lớp học (khoá → chỉ đợt của khoá đó, bộ ảnh Thư viện kéo thả thứ tự, alt riêng từng ảnh; **Gỡ xuống** thay cho xoá — `class_journal_entries.status`; đổi slug → 308 như Bài viết) + Cảm nhận học viên (bắt buộc tick "học viên đã đồng ý" mới Xuất bản; CHECK trong DB). docs/admin.md → Lớp học thực tế.
- `app/(admin)/admin/(khung)/page.tsx`, `app/(admin)/admin/(khung)/nhat-ky-hoat-dong/`, `lib/admin/{overview,activity,activity-types}.ts` — Tổng quan (#172: Lead mới, Nháp đang dở, Đợt sắp hết hạn đăng ký — mỗi khối chỉ đọc khi có quyền) và Nhật ký hoạt động (đọc `audit_log`, lọc theo người / loại nội dung, chỉ Quản trị viên — quyền `audit.view`). Loại mục mới thêm một dòng vào `ACTIVITY_TYPES`. docs/admin.md → Tổng quan và Nhật ký hoạt động.
- `app/(admin)/admin/(khung)/banner/`, `lib/admin/entities/{headbanner,career-banner}*.ts`, `lib/db/banner-entities.ts` — Màn Banner (#168): Headbanner từng trang (slide, `<h1>` ẩn trong bảng `headbanner_pages`) + Banner nghề nghiệp qua Nháp / Xuất bản; ảnh banner là ảnh tĩnh `public/` hoặc ảnh Thư viện (`SiteImage`, `lib/media.ts`). docs/admin.md → Banner.
- `app/` — App Router pages. Site routes live in the `app/(site)/` route group (its `layout.tsx` holds the site providers; `app/layout.tsx` is only `<html>`/font/CSS, shared with admin). One file per route: `/`, `/khoa-hoc`, `/khoa-hoc/[slug]`, `/blog`, `/blog/[slug]`, `/lien-he`, `/gioi-thieu`, `/lop-hoc-thuc-te`, `/lop-hoc-thuc-te/[slug]`, `/chinh-sach-bao-mat`, `/dieu-khoan-su-dung`; Route Handlers `/api/chat`, `/api/lead`; `robots.ts`, `sitemap.ts`, `icon.svg`. Every `page.tsx` is a **server component** that exports metadata via `pageMetadata()` (`lib/seo.ts`) and renders a client page component from `components/site/*-page.tsx`, passing it data read through `lib/content.ts` as props (see Seam dữ liệu below) — don't put `"use client"` back on a `page.tsx`, or the page loses its own title/description/og tags.
- `components/site/` — Site-specific layout primitives: `SitePageShell` (wraps every page with header + footer), `SiteHeader`, `SiteFooter`, `Container`. Also `Headbanner` (full-bleed banner carousel that keeps the image's aspect ratio, swaps to a phone-only image ≤ 767px, plus the visually-hidden `<h1>`), `SiteSearch` (the site's single search box — see `CONTEXT.md` → Ô tìm kiếm), feature components like `AboutPage` (the `/gioi-thieu` page), modals, and cards.
- `components/ui/` — shadcn/ui components of the **site** (admin has its own in `lib/admin-kit/ui/`). Add new ones via `npx shadcn@latest add <component>`.
- `lib/types.ts` — All shared TypeScript types (`Category`, `University`, `Course`, `Cohort`, `BlogCategory`, `BlogPost`, `CompanyInfo`, `FaqItem`, etc.).
- `lib/data/` — **Seed source only** (#129): the site reads every piece of content from Postgres; these files reach it only through `pnpm db:seed`. Split by domain: `courses.ts` (`categories`, `universities`, `courses` with nested `cohorts`), `blog.ts` (`blogCategories`, `blogPosts`), `class-journal.ts`, `legal.ts`, `site.ts` (`companyInfo`, `socialLinks`, headbanner slides per page, `careerBanner`, `faqs`, `partnerBadges`).
- `lib/site-config.ts` — `navItems` and `siteUrl`: code config, not content (the nav points at routes in `app/`), so not in the DB.
- `lib/course-catalog.ts` — Course/Cohort rules as pure functions (ADR-0006): `currentCohort` (đợt đang tuyển), `courseDisplayTitle`, `coursePath` (`/khoa-hoc/<slug>`, ADR-0011), `courseSchema` (JSON-LD), `registrationDeadline`, `featuredCourse`, `defaultCategoryId`, `courseBySlug`, `listedCategories`. Pages pass `useToday()` (`lib/use-today.ts`).
- `lib/site-search.ts` — Ô tìm kiếm as pure functions: `searchSite` (courses ≤ 5 by title only, posts ≤ 3; syllable-level matching, question words dropped, NVSP/CDNN/KTT/TLHD expanded) and `resolveSubmit` (exact course title → course, otherwise ask the AI assistant).
- `lib/search-index.ts` — `getSearchIndex()`: dựng **chỉ mục rút gọn** (`buildSearchIndex` — slug, tên, nhãn, đường dẫn; không Markdown) ở server. `app/layout.tsx` truyền nó qua `SearchIndexProvider` (`components/site/search-index.tsx`); Ô tìm kiếm và Trợ lý đọc bằng `useSearchIndex()` — đừng import `lib/site-data` vào hai component này (#124). Chỉ gọi `getSearchIndex` ở server.
- `lib/class-journal.ts` — Nhật ký lớp học (Lớp học thực tế) rules: `journalFeed`, `journalCourseFilters`, `relatedJournal`, `photoAlbums`, `publishedReviews`, `journalEventSchema` (schema.org Event). Read from the DB (seed: `lib/data/class-journal.ts`); every entry must point at a real course + cohort (composite FK, tested).
- `lib/lead.ts` / `lib/lead-service.ts` — Lead validation + `leadSource`, and `submitLead` behind `/api/lead`: writes the Lead to table `leads` (+ a `lead.sheet` job and, at most once per phone per 24 h, a `lead.email` job in `outbox`, one transaction — `lib/db/leads.ts`) and answers success right away (ADR-0010). `lib/lead-sheet.ts` — the outbox handler that copies a Lead to Google Sheet via Apps Script (formula-injection guard `toSheetCell`, setup in `docs/ops/lead-google-sheet.md`). `lib/admin/lead-email.ts` — the `lead.email` handler (#170): one minimal email (no name, masked phone, link to the Lead screen) via `getMailer()` to `LEAD_NOTIFY_EMAILS` or every usable user with `leads.manage`; `lib/db/scripts/worker.ts` is exempt from the site/admin import boundary because it registers it.
- `lib/outbox.ts` / `lib/outbox-worker.ts` / `lib/db/outbox.ts` — generic outbox (backoff, retry, dead) and the background worker loop; entry `lib/db/scripts/worker.ts` (`pnpm worker`, compose service `worker`, `node db/worker.mjs` in the image). Not Lead-specific: new background jobs add a topic + handler (topics today: `lead.sheet`, `lead.email`). Ops: `docs/ops/outbox.md`.
- `lib/rate-limit.ts` — Rate-limit theo IP cho `/api/chat` và `/api/lead` (#130) as pure functions: fixed-window `createRateLimiter` (fail-open), `clientKey` (IPv6 → /64), thresholds from env. Counters live in Postgres table `rate_limits` (`lib/db/rate-limit.ts`); `lib/rate-limit-server.ts` wires it for the routes, and the services decide *when* to count (`deps.rateLimit`). The client IP comes **only** from `X-Real-IP`, which Caddy always overwrites with `{client_ip}` (trusts `CF-Connecting-IP` only from Cloudflare's IP ranges — see `Caddyfile`). A host behind Cloudflare Tunnel must set `CADDY_EXTRA_TRUSTED_PROXIES=private_ranges` in `.env`, or every visitor shares one IP and one rate limit (#216, `docs/ops/vps-runbook.md`). Never read `CF-Connecting-IP` / `X-Forwarded-For` in the app.
- `lib/turnstile.ts` / `lib/turnstile-server.ts` / `components/site/turnstile.tsx` — Cloudflare Turnstile (#131) on the three Lead forms and on opening the Trợ lý: `/api/lead` rejects a missing/bad token with 403 `challenge-failed`; `/api/chat` checks once per session, then trusts the HMAC-signed session cookie `vtn_chat_pass`. **Off unless both `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` are set** — both are read at **runtime** (the layout passes the sitekey down via `TurnstileProvider`), so no `NEXT_PUBLIC_*` / build-arg. Forms place `{turnstile.slot}` (from `useTurnstile`) under the submit button; it is `display: contents` while the widget is hidden, so the v0.3 layout doesn't move. Lead forms send through `useSendLead()` (`components/site/consult-modal.tsx`), never `fetch` directly: if the form unmounts while waiting for a token, a widget outside the form gets one, and a failed send shows a site-wide notice (#245). Setup and Cloudflare test keys: `docs/ops/turnstile.md`.
- `lib/sentry-*.ts`, `instrumentation.ts`, `instrumentation-client.ts`, `app/global-error.tsx` — Sentry error tracking, off without a DSN. Every event goes through `scrubEvent` (`lib/sentry-scrub.ts`): no Lead/chat bodies, phone numbers, emails, names or cookies leave the system. Never import `@sentry/nextjs` from code that runs on page load — the browser SDK is lazy-loaded via `lib/sentry-client.ts`. Setup: `docs/ops/sentry.md`.
- `components/site/on-demand-dialog.tsx` — Hộp thoại tải sau: Trợ lý (`chat-dialog.tsx`) and Blog Preview Popup are not in the first load; `useIdlePreload` fetches them 2 s after the page finishes, and a failed load shows a "Tải lại trang" dialog instead of crashing the page. Turbopack remembers a failed chunk until reload, so the consult popup (where Leads come from) deliberately stays in the first load. Render Markdown on the server and pass it down as a node (home, blog post, journal detail) so those pages don't ship react-markdown.
- `lib/site-history.ts` — `canGoBackOnSite()` for "Trang trước" on `/gioi-thieu`: go back only when the previous history entry is on this site (Navigation API, with a referrer fallback), otherwise home. Don't use `history.length`: a new tab already has one entry (#212).
- `lib/news-tabs.ts` — `HOME_NEWS_TABS` + `filterPostsForTab` for HOME-05. The tab list is written out explicitly on purpose — see `CONTEXT.md` → News Card.
- `lib/palette.ts` — Brand palette as data plus `contrastRatio()`. `lib/palette.test.ts` asserts every text pair clears its AA threshold; treat it as the executable form of the contrast table below.
- `lib/seo.ts` — `pageMetadata()` (title, description, canonical, full `openGraph` incl. default share image `public/og-image.jpg`) and `SITE_NAME`. `siteUrl` lives in `lib/site-config.ts`.
- `lib/data/legal.ts` — Chính sách bảo mật / Điều khoản sử dụng as Markdown (seed of table `legal_documents`; the pages read the DB; since #169 admins edit it at `/admin/cai-dat`, and publishing changed text sets `updated_at` to today). It describes how visitor data is actually handled (DB + Google Sheet, Gemini, Turnstile, Sentry, cookies) — change it whenever that handling changes, and bump `updatedAt` (for the privacy policy that date is the `policy_version` stored on each Lead). Draft until owner/lawyer approve (O13); `[CHỜ VTN: …]` marks open points. Every Lead form shows `LeadConsent` (`components/site/lead-consent.tsx`) under its submit button.
- `lib/content.ts` — **Server-only** content access layer (`import "server-only"`): `getSiteSettings`, `getHomeContent`, `getCoursesPageContent`, `getCourse` / `getCoursePageContent` (`/khoa-hoc/[slug]`), `getBlogPageContent`, `getBlogPostPageContent`, `getClassJournalPageContent`, `getJournalDetailContent`, `getContactPageContent`, `getLegalDocument`, `getSitemapContent`, `getCourseCatalog` (/api/chat). Everything comes from Postgres: one reader per content area in `lib/db/read-content.ts` (`readCatalog`, `readBlog`, `readClassJournal`, `readBanners`, `readSiteSettings`, `readLegalDocuments`), each wrapped in `unstable_cache` with its own tag from `lib/content-tags.ts` (`courses`, `blog`, `journal`, `banners`, `settings`, `legal`). In `getCatalog()` Ngừng tuyển courses are left out of `courses` (so out of the category bar, search, sitemap and chat) and kept apart in `stoppedCourses`, which only `/khoa-hoc/[slug]` reads; `courseTitles` keeps every course for the journal (#128, #129, #156). Each returns data already trimmed to what its page renders (e.g. `BlogPostSummary` without `body`, `ExplorerCourse`, `RecentClass` in `lib/types.ts`).
- `components/site/site-settings.tsx` — `SiteSettingsProvider` / `useSiteSettings()`: site-wide settings (`navItems`, `socialLinks`, `companyInfo`) from `getSiteSettings()`, provided by `app/layout.tsx` (same pattern as `SearchIndexProvider`). Header, footer and pages read them here.
- `lib/site-data.ts` — Barrel re-exporting everything from `lib/data/`. Only the seed (`lib/db/content.ts`), tests and E2E import it — **never a client component** (see Seam dữ liệu).
- `lib/utils.ts` — `cn()` helper (clsx + tailwind-merge).
- `components/site/markdown.tsx` — `<Markdown>` wrapper (react-markdown + remark-gfm) for Markdown content fields (`Course.instructors/info/syllabus`, `BlogPost.body`).
- `docs/data-model.md` — Full data-model reference: entities, fields, relationships, display logic, and how to add courses/posts.
- `docs/admin-ui.md` — UI/UX conventions for every Trang quản trị screen (layout, status badges, Lưu nháp / Xem trước / Xuất bản bar, leave-page guard, errors). Read it before building any admin screen.
- `CONTEXT.md` — Domain glossary (BlogPost, News Card, Blog Preview Popup, etc.). Read it for product/domain language.
- `public/{navigation,home,course,footer}/` — Assets delivered with Dev Handoff v1.0, named `<section code>-<purpose>`. Several rasters (the Headbanners, the 8 HOME-09 step cards) have their text **baked into the pixels** — keep each `alt` in sync with what the image actually says, and remember such a page needs its own hidden `<h1>`. Rasters ship as **WebP** at their original pixel size (#158; quality ≈ 88 for images with baked text, ≈ 80 for photos) — convert a new JPEG/PNG before adding it, except `public/og-image.jpg`, which stays JPEG for social crawlers. Every `<img>` below the first screen gets `loading="lazy"`, and `width`/`height` (or a CSS aspect-ratio box) so it can't shift the layout; the Headbanner's first slide is the only `fetchpriority="high"` image. Heavy banners also ship smaller **AVIF** copies declared in `lib/static-avif.ts` (`pnpm images:avif` regenerates them; the WebP path stays the one stored in the DB). Static images are cached by browsers for 7 days (`next.config.ts`), so **replacing an image means giving it a new file name**.
- `html/` — Original static HTML mockups used as design reference. Not served by Next.js.
- `e2e/` — Playwright smoke E2E (see Commands → E2E). Unit tests stay next to their module in `lib/` (Vitest).
- `lib/db/` — Postgres schema (Drizzle), migrations, seed from `lib/data`, `readContent`. See **Database** below and `docs/db.md`.

### Page shell pattern

Every page **except `/gioi-thieu`** uses `SitePageShell` from `components/site/site-page-shell.tsx`. The About page deliberately has no shared nav/footer (Feedback v1, bản dựng v0.3): a centred logo linking home, a round "Trang trước" button (falls back to `/` when there is no history), and its own minimal closing block (social icons + NHẬN TƯ VẤN NGAY). Don't "fix" it by wrapping it in the shell. It renders `SiteHeader` **above** the page, then an optional hero section (`headerBackground`, `headerContent`, `headerClassName`), then page content, then `SiteFooter`.

The nav is its own 140px bar on the light page background — it no longer floats over the hero, which is why `SiteHeader` takes no variant/light props. Home and `/khoa-hoc` leave `headerContent` empty and open with a `Headbanner` instead.

## Styling conventions

Tailwind CSS v4 with CSS-variable-based theming defined in `app/globals.css`. Brand colors are Tailwind theme tokens declared in the `@theme` block — these values are the source of truth. The palette comes from **VTN Home/Course Dev Handoff v1.0** and is the same palette baked into the brand assets in `public/` (see [ADR-0005](docs/adr/0005-handoff-v1-brand-palette.md)):

| Token | Hex | Role |
|-------|-----|------|
| `vtn-primary` | `#5246F2` | Primary brand color — main CTA, headings, active state, panels |
| `vtn-secondary` | `#C6E217` | Lime — highlight, badge, icon background, secondary CTA |
| `vtn-accent` | `#F24535` | Urgency **as a fill only** — badge/CTA background, large countdown numerals |
| `vtn-accent-ink` | `#bf372a` | The same red, darkened for **normal-size text** so it clears AA (see below) |
| `vtn-ink` | `#333333` | Body text |
| `vtn-bg` | `#f0efff` | Page background |
| `vtn-surface` | `#ECECF5` | Secondary card surface |

> **Note:** The brand is **purple `#5246F2`**. `public/navigation/logo-nav.svg` contains exactly `#5246f2`, `#c6e217`, `#f24535` and `#333`. An earlier version of this file claimed the brand was blue `#1e40af` and "never purple" — that rule is dead; `vtn-blue` / `vtn-lime` / `vtn-red` / `vtn-lavender` / `vtn-dark` / `vtn-graybar` no longer exist.

### Typography

Font family is **Roboto**, self-hosted with `next/font/local` from `app/fonts/` (one variable woff2, subsets latin + latin-ext + vietnamese, OFL — source, licence and rebuild steps in `app/fonts/README.md`). **Don't switch back to `next/font/google`**: it downloads the font from `fonts.gstatic.com` during `next build`, so CI / Docker / VPS builds break whenever Google is unreachable (PR #145, 16/12/2026). It is declared at exactly weights 400 / 500 / 700 / 900, as before, so `font-semibold` (600) still renders as 700 and `font-extrabold` (800) as 900; CSS variable `--font-roboto`. Black (900) for section titles, card titles and button labels; **Bold (700) for long-form titles** — the course name in the Course Detail View and blog post titles (POST-03, BLOG-03 featured), per bản dựng v0.3; Regular (400) for body. Scale: H1 50px · H2 25px · Body 18px · Caption 13px · Button label 18px.

### Layout metrics

Container max 1200px centered, gutter ≥ 24px (`.vtn-container` already implements this — use it rather than ad-hoc `max-w-[…]`). 12-column grid, 24px column gap, 24px between cards. 120px between sections, 70px from a section title to its content. Radius scale: 8 / 14 / 18 / 25 / 40px.

### Palette discipline

- These rules are for the site. Trang quản trị has its own `ad-*` tokens and themes (ADR-0013).
- **Purple is primary**, **lime is the single accent**, **red is reserved for urgency** (countdowns, hot offers, destructive/error states) — do not use red for plain decoration.
- Keep the palette tight: purple + lime + red + neutrals. Avoid introducing off-palette hues (pink, teal, amber, sky-blue). The `/gioi-thieu` (About) page uses these tokens too — keep it consistent.
- Ambient glows/gradients use purple (`rgba(82, 70, 242, …)`) and lime (`rgba(198, 226, 23, …)`) tints only.

### Accessibility (WCAG AA)

Maintain ≥ 4.5:1 contrast for normal text and ≥ 3:1 for large text (large = ≥ 24px, or ≥ 18.66px bold — note the 18px body size does **not** qualify). Verified ratios for this palette:

| Foreground | Background | Ratio | Verdict |
|---|---|---|---|
| `#333333` | `#f0efff` | 11.13:1 | ✅ |
| `#333333` | `#C6E217` | 8.60:1 | ✅ |
| `#ffffff` | `#5246F2` | 5.97:1 | ✅ |
| `#5246F2` | `#f0efff` | 5.26:1 | ✅ |
| `#ffffff` | `#F24535` | 3.70:1 | ❌ normal text — use `vtn-accent-ink` |
| `#F24535` | `#f0efff` | 3.26:1 | ❌ normal text — use `vtn-accent-ink` |
| `#C6E217` | `#5246F2` | 4.06:1 | ❌ normal text — lime must not be text on purple |
| `#6b6b80` | `#ffffff` | 5.20:1 | ✅ muted caption, on white cards only |

Two standing rules follow: **lime is only ever text on `#333333`-class darks** (never on purple, never on light), and **`vtn-accent` is a fill; `vtn-accent-ink` is the text version.**

### Reusable CSS classes

Defined in `@layer components` in `globals.css`: `.section-title`, `.section-sub`, `.section-dark`, `.btn-lime`, `.btn-red`, `.surface-card`, `.surface-panel`, `.primary-panel`, `.interactive-lift`, `.placeholder-block`, `.deco-bar`, `.dark-divider`, `.no-scrollbar`, `.vtn-section` / `.vtn-section-lead` (section spacing), and the `.about-*` family for the About page.

> `.primary-panel` was called `.blue-panel` before the palette change. `.btn-lime` and `.btn-red` keep their names — lime and red are still lime and red, only their hex shifted.

> **Tailwind gotcha:** shadcn/ui utilities can override custom `@layer components` classes. If a color fix doesn't apply, raise selector specificity or use `!important`.

### Client components

Pages/components that use client hooks (state, effects, IntersectionObserver, GSAP) must declare `"use client"` at the top.

### Seam dữ liệu (#124, #125 · production-plan D17)

Client components never import content data. The flow is always: **server component → `lib/content.ts` → props → client component.**

- A `page.tsx` calls one `get…Content()` from `lib/content.ts` and spreads the result into its `*-page.tsx` client component. Child components get what they need as props from that page component.
- Site-wide settings come from `useSiteSettings()`; the trimmed search index from `useSearchIndex()`. Both providers are filled in `app/layout.tsx`.
- Send only what the page renders. If a client component needs a new field or a new entity, add it to the matching `lib/content.ts` function (trim it there — the RSC payload ends up in the HTML), not an import in the component.
- Enforced by ESLint: `no-restricted-imports` in `components/**` and the local rule `vtn/no-data-in-client` for any `"use client"` file forbid `lib/site-data`, `lib/data/*`, `lib/content` and `lib/search-index`. `lib/content.ts` and `lib/search-index.ts` also `import "server-only"`, so pulling them into a client bundle fails the build.
- Pure rules (`lib/course-catalog.ts`, `lib/class-journal.ts`, `lib/news-tabs.ts`, `lib/blog.ts`) stay importable from both sides; they take data as arguments and accept trimmed types via `Pick<…>` generics.

## Content updates

**All content is read from Postgres** (#128, #129): courses, cohorts, categories, universities, blog posts, Nhật ký lớp học, Cảm nhận học viên, headbanners, career banner, company info, social links, FAQ, partner badges and legal documents. `lib/data/` (re-exported via `lib/site-data.ts`) is only the **seed source** — editing it reaches the site through `pnpm db:seed` (dev/staging; never production). Code-level config (`navItems`, `siteUrl`) lives in `lib/site-config.ts`. Types for those data structures are in `lib/types.ts`. Server pages read them through `lib/content.ts` and pass them down as props (see Seam dữ liệu) — there is no CMS or API layer yet.

The courses/blog data model (entities, fields, relationships, which fields are Markdown, and how to add a course or blog post) is documented in **`docs/data-model.md`** — read it before changing data shapes. Key points: entity IDs are kebab-case slugs; `Course.instructors/info/syllabus` and `BlogPost.body` are Markdown; a course appears on the homepage with a countdown when its `registrationDeadline` is in the future; blog posts with `hotOffer` feed the "Ưu đãi" spots.

## Database

Postgres 17 + Drizzle ORM (plan D14, issue #127). **The site reads all content from the DB** (#128 courses, #129 everything else); `lib/data` is seed-only. Full reference: `docs/db.md`.

- **Rendering ([ADR-0012](docs/adr/0012-site-renders-per-request-with-tagged-data-cache.md)):** `app/layout.tsx` sets `dynamic = "force-dynamic"` — `next build` has no DB, so nothing is prerendered and the build needs no DB. DB reads are cached by tag in Next's Data Cache (`lib/content.ts`); after writing content, call `revalidateTag(CONTENT_TAGS.<x>, "max")`. Don't add a page-level `revalidate`/`force-static`, and don't read the DB outside `lib/content.ts` / `lib/search-index.ts`. No `generateStaticParams` / `dynamicParams = false` on content routes (`/khoa-hoc/[slug]`, `/blog/[slug]`, `/lop-hoc-thuc-te/[slug]`): they run at build time without a DB and would freeze the slug list — an unknown slug 404s through `notFound()` instead. A route outside the layout that reads content (e.g. `app/sitemap.ts`) needs its own `dynamic = "force-dynamic"`.
- **Xem trước (#163):** when Next `draftMode` is on (enabled only by `/admin/xem-truoc` after a real session check), `cachedRead` in `lib/content.ts` skips the Data Cache and reads DB + saved drafts (`lib/db/draft-overlay.ts`) — draft data must never go through `unstable_cache`. A content area becomes previewable by declaring a `RowOverlay` and calling `overlayRows` in its reader in `lib/db/read-content.ts`. Details: `docs/admin.md` → Xem trước.
- `pnpm dev`, `pnpm start` and E2E need a migrated + seeded DB; `pnpm build` does not.

```bash
docker compose -f compose.yaml -f compose.dev.yaml up -d db   # dev only: exposes compose Postgres on 127.0.0.1
pnpm db:migrate && pnpm db:seed                                # seed is idempotent
```

- `lib/db/schema.ts` is the source of truth. After changing it run `pnpm db:generate` and **commit the generated SQL in `lib/db/migrations/`**; CI fails if they drift. Never edit a merged migration — add a new one. Triggers / hand-written SQL go in a `pnpm db:generate --custom` migration.
- Business rules live in the DB where possible: one featured course per category (partial unique index), Nhật ký lớp học / Cảm nhận học viên point at a real course + cohort of that course (composite FK, `RESTRICT`), a referenced course can't be deleted (only Ngừng tuyển — `courses.status`), `hot_offer` only in `uu-dai` (trigger). Keep names in the schema aligned with `CONTEXT.md`.
- Adding a content field means updating `schema.ts`, `seed.ts` and `read-content.ts` together; `pnpm test:db` asserts DB read-back equals `lib/data` for every entity.
- `pnpm db:seed` overwrites content with the file data and refuses to run with `APP_ENV=production`.
- `*.db.test.ts` files run only under `pnpm test:db` (`vitest.db.config.ts`), never under `pnpm test`.

## Docker

The site ships as one Docker image that runs the same way locally, on staging (Oracle **ARM**) and in production ([ADR-0008](docs/adr/0008-one-docker-image-staging-free-vps-production-owner-vps.md)). Human-facing run instructions are in `README.md` → Chạy bằng Docker.

```bash
cp .env.example .env        # first time
docker compose up --build   # app + Postgres 17 + Caddy → http://localhost
```

- `Dockerfile` — multi-stage, `node:24-alpine`, pnpm via corepack. The `deps`/`builder` stages run on `$BUILDPLATFORM` (cross-build: running Node under QEMU is very slow and crashed with SIGILL in CI), installing the sharp binary for `$TARGETARCH` via `pnpm.supportedArchitectures` and pruning the others from the trace; the `runner` stage has no `RUN`. `next.config.ts` sets `output: "standalone"`; the runner stage copies only `.next/standalone` + `.next/static` + `public`. It runs as the `node` user (uid 1000): code is root-owned and read-only, only `.next` is writable (Next writes its image cache and the Data Cache of `lib/content.ts` there). `HEALTHCHECK` hits `/api/health`.
- `compose.yaml` → service `worker` (#157): same image, `node db/worker.mjs`, processes table `outbox` (Lead → Google Sheet); healthcheck = heartbeat file touched after each round. `/api/lead` never waits for it.
- `compose.yaml` → volume `media` (#162) mounted on `app` at `/app/media` (`MEDIA_DIR` in the image): uploaded images of Thư viện ảnh. The runner stage copies an empty `node`-owned `/app/media` from the builder so a fresh named volume is writable by uid 1000 — no `RUN chown`.
- `compose.yaml` → service `migrate`: runs `node db/migrate.mjs` (esbuild bundle of `lib/db/scripts/migrate.ts` + `lib/db/migrations`, built in the Dockerfile) and exits; `app` waits for it (`service_completed_successfully`). A new migration therefore ships inside the image — no extra step. The image also carries `db/seed.mjs` for a freshly built staging (`docker compose run --rm migrate node db/seed.mjs`; refuses `APP_ENV=production`) — `docker.yml` seeds with it before its smoke test.
- `APP_ENV` (runtime, from `.env`): `staging` makes `proxy.ts` add `X-Robots-Tag: noindex, nofollow` to every response and `app/robots.ts` (force-dynamic) disallow everything (`lib/site-env.ts`). Never gate noindex on a build-time value (`NEXT_PUBLIC_*`, a constant read during `next build`): one image serves staging and production, so it must be decided per request from runtime env.
- `app/api/health/route.ts` — runs `select 1` on the DB: `200 {"status":"ok"}`, or `503` when the DB doesn't answer (every page needs it since #128). Used by the Docker healthcheck, Caddy's `depends_on`, and post-deploy smoke tests.
- `compose.yaml` — compose project `vtn-web`. Only Caddy publishes a port (`HTTP_PORT`, default 80); `app` and `db` are internal. The app gets every variable from `.env` at **runtime** (`env_file`) plus a `DATABASE_URL` built from `POSTGRES_*`; `db` gets only the `POSTGRES_*` variables. Never bake secrets into the image (`--build-arg`, `ENV`) — `.env` is in `.dockerignore`.
- Prefer runtime env for anything the browser needs that may differ between staging and production — the layout is `force-dynamic`, so a server component can read it per request and pass it down (that is how `TURNSTILE_SITE_KEY` works).
- `NEXT_PUBLIC_*` variables are inlined into the bundle at **build** time, so they reach the image only as build args (`ARG` → `ENV` in the `builder` stage), never through `.env` at runtime. Today that is `NEXT_PUBLIC_SENTRY_DSN` / `NEXT_PUBLIC_SENTRY_RELEASE`: `compose.yaml` passes them from `.env`, `docker.yml` passes the repo variable `NEXT_PUBLIC_SENTRY_DSN` and `github.sha`. Adding another `NEXT_PUBLIC_*` variable means adding it in all three places. Only public values may be build args.
- `Caddyfile` — plain HTTP reverse proxy on `:80`; Cloudflare in front terminates TLS. Caddy's healthcheck requests `/api/health` through Caddy itself, so `docker compose up --wait` returns only once the whole chain serves.
- `.github/workflows/docker.yml` — builds the image for `linux/amd64` and `linux/arm64` (arm64 is cross-built; only running its container uses QEMU), boots the whole compose stack on each and curls every sitemap URL through Caddy. On `main` it then pushes `ghcr.io/toanht15/vtn-web:<sha>` + `:staging` and runs `deploy-staging` (SSH → `infra/deploy.sh`), which skips green until the `STAGING_SSH_*` secrets exist (`docs/ops/vps-runbook.md` §8).
- `infra/deploy.sh` — pull → migrate (new image) → `up --wait` → smoke (`/api/health`, `/`, `/khoa-hoc`); smoke failure auto-reverts to the previous image; `--rollback` is the one-line rollback. Tested by `infra/test/run.sh --app-image`. On PRs it only runs when Docker-relevant files change (`Dockerfile`, `compose.yaml`, `package.json`, `pnpm-lock.yaml`, `next.config.ts`, …), and always on pushes to `main`.
- `infra/` — VPS scripts (#133): `bootstrap.sh` turns a blank Ubuntu LTS box (amd64/arm64) into a compose host (Docker, user `deploy`, key-only SSH, ufw incl. Docker-published ports, unattended-upgrades, `/opt/vtn-web`, daily backup timer); `backup-db.sh` / `restore-db.sh`. Operator steps (provision, manual deploy, logs, rollback, restore) are in `docs/ops/vps-runbook.md`. Scripts must stay idempotent and `shellcheck`-clean; `.github/workflows/infra.yml` runs shellcheck plus `infra/test/run.sh` (bootstrap twice in a systemd container) on PRs touching `infra/`.
- Because of `output: "standalone"`, `pnpm start` prints "next start does not work with output: standalone". The warning is expected: `pnpm start` still serves the build. Don't remove `standalone` to silence it, or the image breaks.
- Adding a dependency with a native binary? Make sure it has `linux-x64-musl` and `linux-arm64-musl` builds (Alpine), or the image breaks on one architecture.

## Agent skills

### Issue tracker

Issues and PRDs are tracked in GitHub Issues on `toanht15/vtn-web` via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default triage vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `CONTEXT.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.
