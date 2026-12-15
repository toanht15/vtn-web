# Kế hoạch đưa site VTN lên production

> **Trạng thái:** đã thảo luận xong 2 vòng (grill-with-docs, 15/12/2026), không còn nhánh nào hở. **Chưa viết code.**
> Bản trình bày có so sánh từng phương án: [`docs/plan/production-plan.html`](production-plan.html).
> File này là kế hoạch tổng. Quyết định khó đảo ngược nằm trong ADR (`docs/adr/0008` → `0011`), thuật ngữ nằm trong `CONTEXT.md` (mục *Trang quản trị (CMS)*, *Môi trường*).
> Phần còn ghi **[mặc định — chờ owner]** là đề xuất của dev, chờ owner trả lời ở §14.

---

## 1. Bối cảnh

- Giai đoạn review UI/UX đã xong: bản dựng v0.3, Feedback v1, các góp ý trên mobile. Báo cáo review kỹ thuật: [`docs/reports/2026-12-15-project-review.html`](../reports/2026-12-15-project-review.html).
- Bản demo hiện chạy trên **Vercel**. Nội dung là file TypeScript trong `lib/data/` do dev sửa. Có 2 endpoint động: `/api/chat` (Gemini) và `/api/lead` (Google Sheet qua Apps Script).
- Mục tiêu giai đoạn này: biến demo thành **dự án thật**:
  - Nhân viên VTN tự quản lý nội dung.
  - Có staging để VTN thử và duyệt trước.
  - Production chạy trên VPS của owner.
  - Vá xong các lỗi P0/P1 của báo cáo review.
- **Cách làm:** code do AI agent viết, dev review và nghiệm thu (D16).

---

## Tên dự án

Tên gốc **`vtn-web`** (đổi từ `vtn-ui-demo-site` ngày 15/12/2026, khi hết giai đoạn demo), dùng xuyên suốt: repo `toanht15/vtn-web`, folder `vtn-web`, `package.json`, image `vtn-web`, compose project `vtn-web`, bucket R2 `vtn-web-staging` / `vtn-web-prod`. Riêng project Vercel giữ tên cũ (link demo `vtn-ui-demo-site.vercel.app`) cho tới khi tắt demo ở #134.

---

## 2. Quyết định đã chốt

| # | Quyết định | Lý do | Tham chiếu / hệ quả |
|---|---|---|---|
| D1 | **Nhân viên VTN (Biên tập viên) tự nhập nội dung** qua Trang quản trị | Không phụ thuộc dev cho từng lần cập nhật | Cần đăng nhập, upload ảnh, xem trước |
| D2 | **Một Docker image / `docker compose` cho mọi môi trường.** Staging trên VPS free (Oracle Cloud Always Free; dự phòng: máy dev + Cloudflare Tunnel). Production trên VPS của owner. Cloudflare free đứng phía trước (DNS, SSL, CDN, Access, Turnstile, R2) | Staging phải phản ánh đúng production | [ADR-0008](../adr/0008-one-docker-image-staging-free-vps-production-owner-vps.md). Không dùng API riêng của Cloudflare Workers trong app |
| D3 | **Tự viết Trang quản trị**, không dùng Payload/Strapi/Directus | Kiểm soát UX theo nghiệp vụ; tránh phụ thuộc framework; tự nắm toàn bộ và tái dùng được | [ADR-0009](../adr/0009-self-built-admin-instead-of-headless-cms.md). Không tự viết phần mật mã/phiên đăng nhập |
| D4 | **Admin nằm trong cùng app Next.js**, ranh giới sẵn sàng tách (xem §5) | 1 container; xuất bản gọi `revalidateTag` ngay trong process; dùng lại type và hàm nghiệp vụ đã có test | Tách sang monorepo khi có khách hàng thứ hai thật |
| D5 | **Soạn thảo WYSIWYG (Tiptap), lưu Markdown** | Biên tập viên không cần biết cú pháp; giữ nguyên `<Markdown>` render và dữ liệu cũ | Test khứ hồi Markdown → editor → Markdown cho toàn bộ nội dung hiện có |
| D6 | **Production là nguồn nội dung thật duy nhất.** Trước launch: nhập trên staging, rồi chép DB + ảnh sang production **một lần**. Sau launch: sửa trực tiếp trên production. Staging định kỳ lấy bản sao production (Lead ẩn danh) | Không phải làm tính năng "đẩy nội dung" giữa hai DB | CONTEXT.md → Môi trường |
| D7 | **Bản nháp + Xuất bản + Xem trước + Lịch sử** | Sửa trên production mà không lộ bản dở | CONTEXT.md → Trang quản trị |
| D8 | **Lead ghi vào DB trước**, xem/đánh dấu trong admin, rồi **chép sang Google Sheet** (có thử lại) | Không mất Lead khi Apps Script lỗi | [ADR-0010](../adr/0010-lead-stored-in-db-sheet-as-copy.md). Cập nhật Chính sách bảo mật |
| D9 | **Route `/khoa-hoc/[slug]` làm ngay trong đợt launch** | Khoá học là nội dung SEO giá trị nhất | [ADR-0011](../adr/0011-course-detail-route.md). Đổi slug → tự tạo chuyển hướng |
| D10 | **Trợ lý AI giữ Gemini free tier** cả ở production | 0 đồng | Bắt buộc kèm: Chính sách bảo mật ghi rõ dữ liệu chat gửi Google; chat modal nhắc "đừng nhập SĐT/thông tin cá nhân"; giới hạn đầu vào + rate-limit; hết quota → fallback |
| D11 | **Gửi email qua dịch vụ free tier (Resend)** từ `no-reply@<domain>` | Mời và đặt lại mật khẩu Biên tập viên; báo Tư vấn viên khi có Lead mới | Cần bản ghi SPF/DKIM trên Cloudflare DNS |
| D12 | **Team dev vận hành production theo hợp đồng bảo trì.** Owner giữ quyền sở hữu tài khoản VPS, tên miền, Cloudflare; dev được cấp quyền | Owner không có người IT | Phạm vi và phí bảo trì: hỏi owner (O9) |
| D13 | **CI/CD:** PR → lint + tsc + test + E2E + build. Merge `main` → tự deploy staging. Tag `v*` → deploy production **sau khi bấm duyệt** | Không deploy tay; rollback 1 lệnh | §10 |
| D14 | **Stack:** Next.js 16 + React 19 · PostgreSQL 17 · Drizzle ORM + drizzle-kit · Better Auth · zod + react-hook-form + shadcn/ui · Tiptap · sharp → WebP/AVIF → R2 (S3 SDK) · Vitest + Playwright · Caddy · Resend | Xem §4 | — |
| D15 | **Nguồn lực:** 1 dev full-time, chưa có deadline cứng. Chốt ngày launch khi xong giai đoạn 3 | — | §12 |
| D16 | **Làm hết trong MVP**: mọi loại nội dung đều sửa được trong admin lúc launch (kể cả banner 2 chế độ, danh mục/trường, thông tin công ty, FAQ, MXH, trang pháp lý, lịch sử + khôi phục). **Code bằng AI agent, dev review** | Agent gánh khối lượng code; nút thắt là review và phản hồi của owner | §11 quy trình agent + cổng chất lượng |
| D17 | **Cắt "seam dữ liệu" trước khi đổi nguồn sang DB:** server component đọc dữ liệu, truyền props đã cắt gọn xuống component client; Ô tìm kiếm nhận **chỉ mục rút gọn** (tiêu đề, slug, nhãn — không body) | Hiện 12 component client import thẳng `lib/site-data` → toàn bộ nội dung bị đóng vào JS trình duyệt; DB thì client không import được | Lát công việc đầu GĐ1 (+2–3 ngày). Giảm mạnh JS client |
| D18 | **Course có trạng thái Ngừng tuyển, không xoá cứng** khi còn dữ liệu trỏ tới. Ngừng tuyển: rời danh mục, tìm kiếm, sitemap, chat AI; trang khoá vẫn còn, ghi "đã ngừng tuyển" + nút tư vấn. Bài viết/nhật ký có **Gỡ xuống** thay vì xoá | Không gãy link cũ, Nhật ký lớp học và Cảm nhận học viên vẫn nguyên | CONTEXT.md → Ngừng tuyển, Gỡ xuống |
| D19 | **Mỗi lần gửi form là một Lead riêng**; admin nhóm theo SĐT, cảnh báo gửi trùng trong 24 giờ; email báo Tư vấn viên tối đa 1 lần/SĐT/24 giờ | Giữ đúng Nguồn từng lần mà không gọi trùng | CONTEXT.md → Lead |
| D20 | **Đo lường v1: chỉ Cloudflare Web Analytics** (không cookie, không banner). Hỏi owner về quảng cáo (O16); nếu có → GA4/Meta Pixel + đo chuyển đổi Lead + banner đồng ý cookie trước GĐ4 | Không thêm UI chưa thiết kế khi chưa biết có chạy quảng cáo | +2–3 ngày và cần anh Hiệp thiết kế banner nếu O16 = có |
| D21 | **Theo dõi lỗi bằng Sentry (free)** cho server + client, bật lọc dữ liệu cá nhân (không gửi body Lead) | Code do agent viết; lỗi đầu tiên thường xuất hiện trên production | Ghi Sentry vào Chính sách bảo mật như một bên xử lý dữ liệu |
| D22 | **Đồng ý xử lý dữ liệu cá nhân:** giữ dòng chữ `LeadConsent` ở GĐ1–3; DB lưu sẵn `policy_version` + thời điểm hiển thị cho mỗi Lead; chờ owner/luật sư (O17) quyết có cần ô tick bắt buộc | Không tự đổi UI đã chốt khi chưa có ý kiến pháp lý, nhưng không để thiếu dữ liệu bằng chứng | Bật checkbox về sau ~½ ngày |

---

## 3. Kiến trúc tổng thể

```
                 Khách / Biên tập viên
                          │
                ┌─────────▼──────────┐
                │  Cloudflare (free) │  DNS · SSL · CDN cache ảnh/static · WAF cơ bản
                │                    │  Access: khoá staging + /admin*
                └─────────┬──────────┘  Turnstile: chống bot form Lead / chat
                          │
        ┌─────────────────┴──────────────────┐
        │ VPS (staging: Oracle free · prod: VPS owner)
        │  docker compose                    │
        │  ┌────────┐   ┌──────────────────┐ │
        │  │ Caddy  │──▶│ app (Next.js)    │ │──▶ Gemini API (chat)
        │  └────────┘   │  (site) + (admin)│ │──▶ Resend (email)
        │               │  + worker nền    │ │──▶ Apps Script → Google Sheet (chép Lead)
        │               └────────┬─────────┘ │──▶ Cloudflare R2 (ảnh upload, backup DB)
        │               ┌────────▼─────────┐ │
        │               │ Postgres 17      │ │
        │               └──────────────────┘ │
        │  backup: pg_dump hằng ngày → R2    │
        └────────────────────────────────────┘
```

- **Origin không lộ IP:** VPS chỉ mở cổng cho Cloudflare (hoặc dùng Cloudflare Tunnel, không mở cổng nào). SSH chỉ bằng khoá.
- **Worker nền** chạy trong cùng image (lệnh khởi động khác). Đọc bảng `outbox` để chép Lead sang Sheet, gửi email, thử lại khi lỗi. Không thêm Redis/queue.

---

## 4. Tech stack

| Lớp | Chọn | Ghi chú |
|---|---|---|
| Framework | **Next.js 16 (App Router) + React 19**, giữ nguyên | `output: "standalone"` để đóng image nhỏ |
| Ngôn ngữ / styling | TypeScript · Tailwind v4 · shadcn/ui | Admin dùng shadcn/ui; site giữ design system hiện tại |
| Database | **PostgreSQL 17** | Một DB cho mỗi môi trường |
| ORM / migration | **Drizzle ORM + drizzle-kit** | Migration là file SQL trong repo, chạy khi deploy |
| Xác thực | **Better Auth** (email + mật khẩu, phiên, mời người dùng, đặt lại mật khẩu) | Không tự viết mật mã/phiên |
| Form / validate | **zod + react-hook-form** | Một schema zod dùng chung cho client, Server Action và kiểm tra lúc Xuất bản |
| Soạn thảo | **Tiptap**, vào/ra Markdown | Thanh công cụ giới hạn |
| Ảnh | **sharp** → WebP/AVIF nhiều kích thước → **R2** (S3 SDK) | Giải quyết luôn P1 "ảnh nặng" của báo cáo review |
| Email | **Resend** (free tier) | Mẫu email tiếng Việt |
| Chống bot | **Cloudflare Turnstile** + honeypot + rate-limit theo IP (bảng Postgres) | |
| AI | **Gemini** (free tier), giữ adapter `lib/gemini.ts` | Key gửi qua header, không qua query string |
| Test | **Vitest** (giữ) + **Playwright** E2E | E2E chạy trên Postgres thật trong CI |
| Reverse proxy | **Caddy** | |
| CI/CD | **GitHub Actions** → image lên **GHCR** → SSH deploy | |
| Theo dõi | Uptime: **UptimeRobot / Better Stack free** · Lỗi: **Sentry free** (D21) · Phân tích: **Cloudflare Web Analytics** (D20) | GA4/Pixel chỉ khi O16 = có |

---

## 5. Cấu trúc code và ranh giới

```
app/
  (site)/          site công khai (các route hiện có + /khoa-hoc/[slug])
  (admin)/admin/   Trang quản trị
  api/             chat, lead, auth (Better Auth), preview, revalidate nội bộ
lib/
  domain/          nghiệp vụ thuần VTN (course-catalog, class-journal, site-search, lead…) — đã có test
  content/         đọc nội dung đã xuất bản cho site (thay lib/site-data); gắn cache tag
  db/              schema Drizzle, migration, seed
  admin-kit/       auth, media, nháp/xuất bản, audit, outbox — KHÔNG biết gì về VTN
  admin/           cấu hình các màn admin cho thực thể VTN (dùng admin-kit + domain)
```

**Quy tắc import** (kiểm tra bằng ESLint `no-restricted-imports`):
- `(site)` không import `(admin)`, `lib/admin*`.
- `lib/admin-kit` không import `lib/domain`, `lib/admin`.
- `lib/domain` không import `db`, React, Next — giữ thuần như hiện tại.

---

## 6. Mô hình dữ liệu (đề xuất cho DB)

Ánh xạ từ `lib/types.ts`. ID công khai vẫn là **slug** (ADR-0006); bảng có thêm `id` uuid nội bộ để đổi slug không gãy quan hệ.

| Nhóm | Bảng | Ghi chú |
|---|---|---|
| Khoá học | `categories`, `universities`, `courses` (+ `status`: đang tuyển / **ngừng tuyển**), `cohorts` | Xoá Course còn được trỏ tới → chặn (D18). `courses.featured`: ràng buộc DB tối đa 1 khoá đại diện mỗi danh mục (partial unique index). Cohort là bảng con (`course_id`, `code` unique theo khoá) |
| Blog | `blog_categories` (5 mục cố định, seed), `blog_posts`, `hashtags`, `blog_post_hashtags` | `hot_offer` chỉ hợp lệ khi category = `uu-dai` (check ở zod + DB) |
| Lớp học thực tế | `class_journal_entries` (FK `course_id` + `cohort_id`), `class_journal_photos`, `student_reviews` (bắt buộc cờ `consent_confirmed`), `class_profile_stats` | Ràng buộc "phải trỏ tới khoá + đợt có thật" chuyển từ test dữ liệu sang **khoá ngoại** |
| Banner | `headbanner_slides` (theo trang, ảnh desktop + mobile, alt, h1 ẩn, thứ tự), `career_banners` (chế độ `image_text` / `image_only`, nhãn, tiêu đề, cỡ chữ %, link, 2 ảnh) | |
| Cài đặt site | `site_settings` (1 dòng: thông tin công ty, hotline, Zalo…), `social_links`, `faqs`, `partner_badges`, `legal_documents` | |
| Media | `media` (key R2, kích thước, các biến thể, alt mặc định, người upload) | Xoá media đang được dùng → chặn |
| Xuất bản | `drafts` (`entity_type`, `entity_id`, `data` jsonb, người sửa, thời điểm) · `revisions` (ảnh chụp jsonb mỗi lần Xuất bản) | Xem §7.2 |
| URL | `redirects` (`from_path`, `to_path`, 308) | Tự tạo khi đổi slug khoá/bài |
| Lead | `leads` (dữ liệu form + `source` + `status` + `assigned_to` + ghi chú + `policy_version` + `consent_shown_at`) | Mỗi lần gửi một dòng; index theo SĐT để nhóm (D19). Trạng thái: hỏi owner (O6) |
| Hệ thống | Bảng của Better Auth (`user`, `session`, `account`, `verification`) + `user.role` · `audit_log` · `outbox` · `rate_limits` | |

**Chuyển dữ liệu cũ:** viết script seed đọc thẳng `lib/data/*.ts` và ghi vào DB (chạy idempotent). Sau khi site đọc từ DB, `lib/data/` chỉ còn là nguồn seed cho dev/test.

---

## 7. Trang quản trị

### 7.1 Màn hình (MVP = tất cả, theo D16)

| Khu | Màn | Điểm nghiệp vụ cần chú ý |
|---|---|---|
| Tổng quan | Dashboard: Lead mới, nháp đang dở, đợt sắp hết hạn đăng ký | |
| Khoá học | Danh sách + sửa khoá; tab Đợt (thêm/sửa/xoá đợt) | Đánh dấu khoá đại diện (gỡ khoá cũ trong cùng danh mục); hiện **đợt đang tuyển** đúng như site tính; đổi slug → tạo redirect |
| Danh mục / Trường | CRUD | `listed`, `shortName` có xuống dòng |
| Bài viết | Danh sách (lọc chuyên mục), sửa bài, hashtag, ưu đãi | `hotOffer` chỉ cho chuyên mục Ưu đãi |
| Lớp học thực tế | Nhật ký (chọn khoá → chọn đợt của khoá đó), bộ ảnh (kéo thả thứ tự), Cảm nhận học viên | Checkbox "học viên đã đồng ý" bắt buộc |
| Banner | Headbanner theo từng trang; Banner nghề nghiệp 2 chế độ với xem trước trực tiếp, cỡ chữ 70–140% | Bắt buộc alt; nhắc "chữ trong ảnh phải khớp alt + h1" |
| Thư viện ảnh | Upload, tìm, xem nơi đang dùng | Cảnh báo kích thước sai tỉ lệ (1920:720, 1080×1080…) |
| Cài đặt site | Thông tin công ty, MXH, FAQ, đối tác, trang pháp lý | Trang pháp lý: chỉ Quản trị viên |
| Lead | Danh sách, lọc theo nguồn/trạng thái, đổi trạng thái, ghi chú, xuất CSV | Chỉ người có quyền xem Lead |
| Người dùng | Mời qua email, vai trò, khoá tài khoản | Chỉ Quản trị viên |
| Nhật ký hoạt động | Ai sửa/xuất bản gì, lúc nào | Chỉ Quản trị viên |

Giao diện **tiếng Việt, đúng thuật ngữ trong CONTEXT.md** ("Xuất bản", không "Publish"; "Đợt", không "Cohort").

### 7.2 Cơ chế nháp / xuất bản / xem trước / lịch sử

- **Bảng typed** (`courses`, `blog_posts`…) chỉ chứa **bản đang chạy**; site chỉ đọc từ đây.
- **Lưu** → ghi `drafts.data` (jsonb). Validate nhẹ, cho phép thiếu trường.
- **Xem trước** → Next `draftMode`: trang thật render bằng dữ liệu nháp. Link xem trước chỉ mở được khi đã đăng nhập.
- **Xuất bản** (trong 1 transaction):
  1. Validate đầy đủ bằng zod.
  2. Ghi vào bảng typed.
  3. Thêm 1 dòng `revisions`.
  4. Xoá nháp.
  5. Ghi `audit_log`.

  Sau khi commit thì gọi `revalidateTag` cho các trang liên quan.
- **Khôi phục** một revision cũ = tạo **nháp** từ ảnh chụp đó. Không ghi đè thẳng, vẫn phải bấm Xuất bản.
- Hai người cùng sửa một mục: nháp có `version`; lưu đè phiên bản cũ hơn sẽ bị từ chối kèm thông báo.

### 7.3 Vai trò [mặc định — chờ owner, O5]

- **Quản trị viên:** toàn quyền, gồm người dùng, cài đặt, trang pháp lý, nhật ký hoạt động.
- **Biên tập viên:** nội dung + media + xem/xử lý Lead.
- (Tuỳ owner) **Tư vấn viên:** chỉ xem/xử lý Lead.

---

## 8. Site công khai: thay đổi cho production

0. **Cắt seam dữ liệu** (D17): bỏ mọi import `lib/site-data` trong component client; server truyền props gọn; Ô tìm kiếm dùng chỉ mục rút gọn.
1. **Đọc dữ liệu từ DB** qua `lib/content` (thay `lib/site-data`). Trang render tĩnh + cache theo tag; Xuất bản làm mới đúng tag. Countdown vẫn tính ở client (`useToday`), không cần build lại theo ngày.
2. **`/khoa-hoc/[slug]`** (D9): metadata riêng, JSON-LD `Course`, sitemap, `?course=` → 308. Sửa CONTEXT.md → Course Detail View khi xong.
3. **Vá P0** (báo cáo review):
   - `/api/chat`: tối đa ~20 lượt, ~1 000 ký tự/tin, lượt cuối phải là `user`, timeout, rate-limit theo IP, Turnstile khi mở chat.
   - `/api/lead`: giới hạn độ dài, bọc chống chèn công thức, honeypot + Turnstile + rate-limit, secret dùng chung với Apps Script.
4. **Ảnh:** mọi ảnh upload đi qua pipeline sharp. Asset tĩnh hiện có được nén lại (WebP/AVIF), `loading="lazy"` dưới màn hình đầu, `fetchpriority="high"` cho Headbanner, khai báo `width`/`height`.
5. **Vùng chạm mobile** ≥ 24 px (chấm phân trang, nút tìm kiếm).
6. **Nội dung pháp lý:** cập nhật Chính sách bảo mật theo D8 (Lead lưu DB + Sheet), D10 (chat gửi Google), D11 (email qua Resend), thời gian lưu Lead (O7).
7. **SEO chuyển nhà:** nếu tên miền đã có site cũ thì lập bảng redirect URL cũ → mới (O4). `robots` chặn toàn bộ staging, và staging nằm sau Cloudflare Access.

---

## 9. Môi trường và hạ tầng

| | Local | Staging | Production |
|---|---|---|---|
| Máy | máy dev, `docker compose` | Oracle Cloud Always Free (ARM). Dự phòng: máy dev/mini PC + Cloudflare Tunnel | VPS owner: Ubuntu LTS, 2 vCPU / 4 GB / 40 GB SSD (đề xuất) |
| Domain | `localhost` | `staging.<domain>` | `<domain>` + `www` |
| Truy cập | — | Cloudflare Access: chỉ email trong danh sách (O3) | Công khai; `/admin*` sau Cloudflare Access + đăng nhập |
| Dữ liệu | seed từ `lib/data` | Trước launch: nội dung thật VTN nhập. Sau launch: bản sao production, Lead đã ẩn danh | Nguồn thật |
| Ảnh | MinIO trong compose (hoặc bucket R2 dev) | Bucket R2 `vtn-web-staging` | Bucket R2 `vtn-web-prod` |
| Gemini / Resend / Sheet | key dev | key free / Sheet thử | key free / Sheet thật (O8) |
| Backup | — | hằng ngày, giữ 7 ngày | `pg_dump` hằng ngày → R2, giữ 30 ngày + 12 bản tháng. **Thử khôi phục mỗi quý** |

**Biến môi trường** (server-only, trong file `.env` trên VPS, không commit; `.env.example` liệt kê đủ): `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_URL`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `RESEND_API_KEY`, `MAIL_FROM`, `LEAD_SHEET_WEBHOOK_URL`, `LEAD_SHEET_SECRET`, `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `LEAD_NOTIFY_EMAILS`, `APP_ENV`.

**Cloudflare (free) cần cấu hình:** chuyển nameserver; DNS (A/CNAME proxied, SPF/DKIM/DMARC cho Resend); SSL Full (strict); Access app cho `staging.*` và `<domain>/admin*`; Turnstile site key; R2 bucket + custom domain ảnh (`media.<domain>`); cache rule cho `/_next/static/*` và ảnh; Web Analytics.

**Rủi ro staging Oracle:** máy có thể bị thu hồi hoặc hết máy trong vùng. Vì vậy toàn bộ cài đặt VPS phải là **một script trong repo** (`infra/bootstrap.sh`: Docker, firewall, user deploy, unattended-upgrades), dựng lại được trong dưới 30 phút.

---

## 10. CI/CD

1. **Pull request** → GitHub Actions chạy lần lượt: `pnpm lint` → `tsc --noEmit` → `vitest` → Playwright E2E (Postgres service) → `next build`. Tất cả phải xanh mới merge được (branch protection).
2. **Merge `main`** → build image `ghcr.io/<org>/vtn-web:<sha>` → SSH vào staging:
   1. `docker compose pull`
   2. chạy migration
   3. `up -d`
   4. smoke test (`/`, `/khoa-hoc`, `/api/health`)
3. **Tag `v1.x.y`** → job production có **environment protection** (dev bấm duyệt) → các bước như staging, nhưng **backup DB trước khi migrate**.
4. **Rollback:** deploy lại tag trước bằng 1 lệnh. Migration phải theo kiểu "mở rộng trước, thu hẹp sau" để image cũ vẫn chạy được trên schema mới.
5. Bản demo Vercel: tắt khi staging mới chạy ổn (sau giai đoạn 1).

---

## 11. Quy trình làm với AI agent (D16)

- **Đơn vị công việc:** mỗi issue GitHub là một lát dọc nhỏ, làm xong là thấy được trên staging. Có tiêu chí nghiệm thu kiểm chứng được và nhãn `ready-for-agent` (xem `docs/agents/`). Dùng skill `to-issues` để cắt kế hoạch này thành issue.
- **Agent làm trong worktree/branch riêng** → mở PR → CI xanh → `/code-review` → **dev review** → merge.
- **Cổng chất lượng cứng:**
  - Không merge khi CI đỏ hoặc thiếu test cho nhánh logic mới.
  - Mỗi thực thể admin có ít nhất 1 E2E: tạo nháp → xem trước → xuất bản → thấy trên site.
  - Mỗi PR liệt kê migration DB và cách rollback.
- **Khu vực con người phải đọc từng dòng:**
  - xác thực, phiên, phân quyền
  - upload/xử lý file
  - Lead và mọi dữ liệu cá nhân
  - migration xoá/đổi cột
  - cấu hình Cloudflare/VPS
  - nội dung pháp lý
- **AGENTS.md / CONTEXT.md** cập nhật song song: mỗi PR đổi kiến trúc phải sửa docs trong cùng PR.

---

## 12. Giai đoạn và mốc

Ước lượng theo lịch, khi agent viết code và **1 dev review full-time**. Nút thắt là review và phản hồi của owner.

| GĐ | Nội dung | Bàn giao thấy được | Ước lượng |
|---|---|---|---|
| **0. Chuẩn bị** | Owner trả lời O1–O3; chuyển DNS về Cloudflare; tạo tài khoản Oracle, R2, Resend, Turnstile; repo: CI cơ bản, branch protection | Checklist hạ tầng xong | 3–5 ngày (phụ thuộc owner) |
| **1. Nền tảng** | Cắt seam dữ liệu (D17), Docker/compose, Postgres + Drizzle, seed từ `lib/data`, site đọc từ DB, vá P0, `infra/bootstrap.sh`, deploy staging tự động | `staging.<domain>` chạy y hệt demo nhưng đọc DB; P0 đã vá; Sentry nhận lỗi | 2–2,5 tuần |
| **2. Lõi admin** | Better Auth (mời, đặt lại mật khẩu, vai trò), media + R2 + sharp, cơ chế nháp/xuất bản/xem trước/lịch sử, audit, admin Khoá học + Đợt + Danh mục + Trường | VTN đăng nhập staging, sửa một khoá và xuất bản | 2–3 tuần |
| **3. Đủ nội dung** | Admin Bài viết, Lớp học thực tế, Banner 2 chế độ, Cài đặt site, Lead (DB + outbox chép Sheet + email báo), `/khoa-hoc/[slug]` + redirect | VTN tự nhập toàn bộ nội dung thật trên staging → **chốt ngày launch** | 2–3 tuần |
| **4. Cứng hoá** | Nén ảnh, vùng chạm mobile, E2E đủ luồng, cập nhật pháp lý, backup + thử khôi phục, giám sát, kiểm thử bảo mật cơ bản, Lighthouse trên staging | Checklist go-live xanh; owner nghiệm thu UAT trên staging | 1–1,5 tuần |
| **5. Launch** | Owner mua VPS (~3 tuần trước); bootstrap prod; chép DB + ảnh staging → prod; chuyển DNS; theo dõi 2 tuần | Site thật chạy; bàn giao runbook | 3–5 ngày + 2 tuần theo dõi |

**Tổng:** ~8,5–11,5 tuần lịch. Mốc quyết định: cuối GĐ3 mới chốt ngày launch với owner.

---

## 13. Rủi ro

| Rủi ro | Ảnh hưởng | Giảm thiểu |
|---|---|---|
| Admin tự viết trượt tiến độ | Launch chậm | Giai đoạn có bàn giao; nếu GĐ2 trượt quá 50% thì đánh giá lại Payload (ADR-0009) |
| Code agent có lỗi bảo mật ở auth/upload/Lead | Lộ dữ liệu cá nhân | Không tự viết mật mã; danh sách khu vực đọc từng dòng; Cloudflare Access lớp ngoài cho `/admin*` |
| Oracle thu hồi/không cấp máy staging | Mất staging | Script dựng lại; dự phòng máy dev + Tunnel; hoặc owner mua VPS sớm |
| Gemini free hết quota / đổi điều khoản / khai tử model | Chat rơi vào fallback | Fallback có sẵn; `GEMINI_MODEL` đổi bằng env; theo dõi log lỗi chat |
| Owner phản hồi chậm (nội dung, DNS, VPS) | Chặn GĐ0 và GĐ3 | Danh sách Q&A có hạn chót theo giai đoạn (§14) |
| Khứ hồi Markdown qua Tiptap làm hỏng nội dung cũ | Lệch hiển thị | Test snapshot toàn bộ nội dung seed qua editor |
| VPS đơn lẻ sập | Site ngừng | Uptime alert; backup R2; khôi phục sang máy mới bằng script < 1 giờ (RTO), mất tối đa 24 giờ dữ liệu (RPO) — chốt với owner (O10) |

---

## 14. Q&A cần chốt với owner

| # | Câu hỏi | Vì sao cần | Cần trước | Đề xuất của dev |
|---|---|---|---|---|
| O1 | Ai đang giữ tên miền `viettinhnguyen.vn`, đăng ký ở đâu, ai có quyền đổi nameserver? | Chuyển DNS về Cloudflare | GĐ0 | Chuyển nameserver về Cloudflare; owner là chủ tài khoản, cấp quyền cho dev |
| O2 | Mua VPS ở đâu, ai giữ tài khoản, ai trả gia hạn? | Production | ~3 tuần trước launch | Nhà cung cấp có datacenter VN/SG; Ubuntu LTS 2 vCPU/4 GB/40 GB |
| O3 | Danh sách email người VTN được vào staging và admin, kèm vai trò từng người | Cloudflare Access + tài khoản | GĐ0 | — |
| O4 | Tên miền đang có site cũ không? Có URL nào đang được Google index hoặc in trên ấn phẩm? | Bảng redirect, tránh mất SEO | GĐ3 | Gửi danh sách URL quan trọng |
| O5 | Có cần bước **duyệt** trước khi xuất bản không? Mấy vai trò? | Phân quyền | GĐ2 | 2 vai trò (Quản trị viên, Biên tập viên), không duyệt; thêm vai Tư vấn viên nếu cần |
| O6 | Lead đi qua những **trạng thái** nào? Có phân Lead cho từng tư vấn viên không? | Màn Lead | GĐ3 | Mới → Đã liên hệ → Đã đăng ký / Không liên lạc được / Không quan tâm |
| O7 | Giữ Lead bao lâu rồi xoá? Ai được xem Lead? | Chính sách bảo mật, tuân thủ quy định bảo vệ dữ liệu cá nhân | GĐ4 | 24 tháng; chỉ vai có quyền Lead |
| O8 | Ai nhận email báo Lead mới? Sheet Lead thật là sheet nào; vẫn cần chép sang Sheet không? | D8, D11 | GĐ3 | — |
| O9 | Phạm vi và phí **hợp đồng bảo trì** (giờ hỗ trợ, thời gian phản hồi khi sập, số giờ sửa nội dung/tính năng mỗi tháng) | D12 | trước launch | Viết phụ lục SLA |
| O10 | Chấp nhận mất tối đa bao nhiêu dữ liệu và ngừng bao lâu khi VPS hỏng? | Backup/khôi phục | GĐ4 | RPO 24 giờ, RTO 4 giờ |
| O11 | Các nội dung còn treo trong issue #97: link MXH thật, 4 khoá Quản lý giáo dục/Quản trị nhân sự, số liệu CLASS-03, file Handoff Template | Nội dung launch | GĐ3 | — |
| O12 | Đồng ý Trợ lý AI dùng Gemini free (Google có thể dùng nội dung chat để cải thiện sản phẩm) và ghi điều này vào Chính sách bảo mật? | D10, pháp lý | GĐ4 | Đồng ý, kèm nhắc khách không nhập thông tin cá nhân |
| O13 | Ai soạn và duyệt nội dung pháp lý (Chính sách bảo mật, Điều khoản)? | Trách nhiệm pháp lý | GĐ4 | Owner/luật sư của owner duyệt bản dev soạn |
| O14 | Ai là người nghiệm thu (UAT) trên staging? Tiêu chí nghiệm thu là gì? | Chốt launch | GĐ3 | Checklist UAT do dev soạn |
| O15 | Có cần tiếng Anh/đa ngôn ngữ, đăng ký trực tuyến hay thanh toán học phí online trong năm tới không? | Tránh thiết kế đóng đường | GĐ1 | Không ở v1; schema không chặn |
| O16 | VTN có (hoặc sắp) chạy quảng cáo Facebook/Google để tuyển sinh không? Cần đo chuyển đổi Lead theo chiến dịch không? | D20: quyết định GA4/Pixel + banner đồng ý cookie | GĐ3 | Nếu có: GA4 + Meta Pixel qua GTM, chỉ bật sau khi khách đồng ý |
| O17 | Theo Luật Bảo vệ dữ liệu cá nhân (hiệu lực 1/1/2026), form Lead có cần ô "Tôi đồng ý…" bắt buộc tick không, hay dòng thông báo hiện tại là đủ? | D22, trách nhiệm pháp lý | GĐ4 | Hỏi luật sư của owner; dev đã lưu sẵn dữ liệu bằng chứng |
| O18 | Ai sở hữu mã nguồn? Khi kết thúc hợp đồng có bàn giao repo (`toanht15/vtn-web`) sang tài khoản/org của VTN không? | Quyền sở hữu và chuyển giao; D12 mới nói về VPS/tên miền/Cloudflare | Trước khi ký hợp đồng bảo trì | Repo ở tài khoản dev trong lúc phát triển; ghi rõ điều khoản bàn giao trong hợp đồng |

---

## 15. Việc tiếp theo

1. Dev đọc lại file này + ADR-0008 → 0011 (bản trình bày: `production-plan.html`).
2. Gửi owner §14 (có thể tách thành tài liệu riêng gửi khách).
3. Cắt GĐ0–GĐ1 thành issue `ready-for-agent` (skill `to-issues`).
