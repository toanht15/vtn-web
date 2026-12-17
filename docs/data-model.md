# Mô hình dữ liệu — Khoá học & Blog

**Nguồn dữ liệu của site là Postgres** (#128, #129). Kiểu dữ liệu nằm trong [lib/types.ts](../lib/types.ts);
bảng, ràng buộc và cách đổi schema xem [docs/db.md](db.md).

> `lib/data/` giờ **chỉ là nguồn seed** cho DB dev/test/staging mới dựng: mọi thực thể dưới đây có bảng tương ứng
> trong `lib/db/schema.ts`, `pnpm db:seed` ghi `lib/data` vào DB. Sửa một file trong `lib/data` chỉ hiện lên site
> sau `pnpm db:seed`; production không seed (D6). Ngoại lệ: menu chính (`navItems`) và `siteUrl` là cấu hình code
> trong [lib/site-config.ts](../lib/site-config.ts) — chúng trỏ vào route của `app/`, nên đổi chúng là đổi code.

Server đọc qua [lib/content.ts](../lib/content.ts) (hàm đọc DB trong `lib/db/read-content.ts`, cache theo tag)
rồi truyền xuống component client bằng props — component client không import dữ liệu (AGENTS.md → Seam dữ liệu).
Chưa có Trang quản trị: hôm nay thêm/sửa nội dung = sửa `lib/data/` rồi seed (dev/staging).

## Sơ đồ quan hệ

```
Category ─┐
          ├──< Course >── cohorts: Cohort[]   (Cohort lồng trong Course)
University ┘

BlogCategory ──< BlogPost
```

- `Course.categoryId` → `Category.id`
- `Course.universityId` → `University.id` (một khoá do **một** trường cấp chứng chỉ — chỉ để hiển thị/tra cứu, **không** dùng để chọn khoá)
- Khoá được chọn/trỏ tới bằng **`slug`** (ADR-0006). Mỗi `Category` có tối đa một khoá `featured` (khoá đại diện)
- `Cohort` là các đợt khai giảng, **lồng trực tiếp** trong `Course.cohorts`
- `BlogPost.categoryId` → `BlogCategory.id`

ID là **slug string kebab-case** (đọc được, dùng được cho URL), không dùng id số.

## Khoá học — `lib/data/courses.ts`

### `Category` / `University`
| Field | Kiểu | Ghi chú |
|---|---|---|
| `id` | string | slug, vd `"van-thu-luu-tru"`, `"nhan-van-hcm"` |
| `label` | string | (Category) tên hiển thị |
| `listed?` | boolean | (Category) `false` = không hiện trên thanh danh mục; khoá vẫn tìm được |
| `shortName` | string | (University) tên ngắn cho tab; có thể chứa `\n` để xuống dòng |
| `fullName` | string | (University) tên đầy đủ |

### `Course`
| Field | Kiểu | Ghi chú |
|---|---|---|
| `slug` | string | **định danh duy nhất** của khoá; URL công khai `/khoa-hoc/<slug>` (ADR-0011) — đổi slug là gãy link đã chia sẻ |
| `title` | string | tên khoá |
| `categoryId` | string | → `Category.id` |
| `universityId` | string | → `University.id` |
| `featured?` | boolean | khoá đại diện của danh mục — hiện khi bấm danh mục (tối đa 1/danh mục; không có → khoá đầu tiên) |
| `summary` | string | mô tả ngắn (card, homepage) |
| `image` | string | URL ảnh (ảnh `public/`, hoặc biến thể WebP 960px của ảnh Thư viện ảnh) |
| `imageMedia?` | MediaImage | Ảnh từ Thư viện ảnh (#164): mọi cỡ AVIF/WebP; DB `courses.image_media_id` |
| `imageAlt?` | string | Alt nhập ở Trang quản trị; không có → tên khoá |
| `audience` | string (văn bản thuần) | Đối tượng học — hiện riêng trên thẻ khoá |
| `certificate` | string (văn bản thuần) | Chứng chỉ, viết tay (vd "do Trường … cấp"), không suy từ `University` |
| `instructors` | **Markdown** | danh sách giảng viên |
| `info` | **Markdown** | "Thông tin khoá học": hình thức, **học phí** — viết tay |
| `syllabus` | **Markdown** | "Chương trình giảng dạy" |
| `cohorts` | `Cohort[]` | các đợt khai giảng |

### `Cohort` (lồng trong Course)
| Field | Kiểu | Ghi chú |
|---|---|---|
| `code` | string | mã đợt, vd `"K34"` → hiển thị "Khóa 34" |
| `startDate` | string (ISO) | ngày khai giảng (hiển thị "Dự kiến khai giảng …") |
| `registrationDeadline?` | string (ISO) | hạn đăng ký của đợt; đợt đang tuyển còn hạn → countdown |
| `sessionCount` | number | số buổi học của đợt |
| `schedule` | string (free text) | lịch học, vd `"14 buổi, 18g30 – 21g30, T2-4-6"` |

**Đợt đang tuyển** = đợt có `startDate` gần nhất ở tương lai — là đợt duy nhất người dùng thấy (không có
bộ chọn đợt); đợt cũ vẫn giữ trong dữ liệu. Các quy tắc này nằm trong `lib/course-catalog.ts`
(`currentCohort`, `courseDisplayTitle`, `registrationDeadline`, `featuredCourse`, `defaultCategoryId`, `courseBySlug`).

> **Lưu ý:** học phí **viết tay trong `info`** (Markdown), không có field giá riêng.

## Blog — `lib/data/blog.ts`

### `BlogCategory` — 5 mục cố định
`tin-tuc` (Tin tức) · `su-kien` (Sự kiện) · `uu-dai` (Ưu đãi) · `cong-dong` (Cộng đồng) · `thu-vien` (Thư viện — tài liệu/biểu mẫu tham khảo)

### `BlogPost`
| Field | Kiểu | Ghi chú |
|---|---|---|
| `slug` | string | định danh + URL `/blog/{slug}` |
| `title` | string | tiêu đề |
| `categoryId` | string | → `BlogCategory.id` |
| `excerpt` | string | tóm tắt (card) |
| `publishedAt` | string (ISO `YYYY-MM-DD`) | dùng để **sort mới nhất** |
| `image` | string | URL ảnh (ảnh `public/`, hoặc biến thể WebP 960px của ảnh Thư viện ảnh) |
| `imageAlt?` | string | alt nhập ở Trang quản trị (chỉ có khi bài dùng ảnh Thư viện ảnh) |
| `hotOffer?` | boolean | chỉ dùng cho bài `uu-dai`: hiển thị ở "Ưu đãi đang chạy" (home) + "Ưu đãi hot" (blog) |
| `body` | **Markdown** | nội dung bài viết |
| `hashtags?` | string[] | chủ đề gắn tay, không có `#` (vd `"nvsp"`); bấm → `/blog?tag=<tag>`; dùng để chọn Bài viết liên quan (`lib/blog.ts`) |

> Lượt xem và đánh giá sao **cố tình chưa có field** — chỉ thêm khi có nơi đếm/lưu thật (CONTEXT.md → BlogPost).

## Dùng chung — `lib/data/site.ts` (seed) · `lib/site-config.ts` (code)

- `companyInfo: CompanyInfo` — `{ name, address, hotline, website }` (bảng `site_settings`). Dùng cho khối
  "Mọi thông tin liên hệ" ở chi tiết khoá học và chi tiết blog.
- `socialLinks`, `partnerBadges`, `faqs`, các mảng Headbanner theo trang và `careerBanner` — mỗi thứ một bảng.
- `navItems`, `siteUrl` — **không** ở DB: nằm trong `lib/site-config.ts`.

## Markdown

Các field Markdown render qua [components/site/markdown.tsx](../components/site/markdown.tsx)
(`react-markdown` + `remark-gfm`). Tailwind v4 không có `@tailwindcss/typography` nên style qua component
map; màu/cỡ chữ điều khiển bằng `className` của container (`<strong>` kế thừa màu để dùng được trên nền tối).

## Logic hiển thị (wiring)

- **Homepage** (`components/site/home-page.tsx`): khoá ở card "Khám phá khoá học" = khoá có `registrationDeadline` tương lai
  gần nhất; countdown đếm tới deadline đó. "Hôm nay có gì mới?" = `blogPosts` sort `publishedAt` desc,
  tab lọc theo category, lấy 6 bài. "Ưu đãi đang chạy" = `blogPosts` có `hotOffer`.
- **Khoá học** (`components/site/courses-page.tsx`): chọn danh mục + trường + mã khoá → tìm `Course` khớp
  `categoryId + universityId` và `Cohort` theo `code`. "Khoá học liên quan" = course cùng `categoryId`.
- **Blog** (`components/site/blog-page.tsx`): tab từ `blogCategories`; hero = bài mới nhất; "Ưu đãi hot" = `hotOffer`.
- **Blog chi tiết** (`components/site/blog-post-page.tsx`): tra `blogPosts` theo `slug` (`notFound()` nếu không có),
  render `body` Markdown; "Bài viết liên quan" = cùng `categoryId`.

## Cách thêm nội dung

Trên DB dev/staging: sửa `lib/data` như dưới rồi chạy `pnpm db:seed`. (Production sẽ sửa qua Trang quản trị.)

**Thêm 1 khoá học** — thêm object vào `courses` trong `lib/data/courses.ts`:
- đặt `slug` mới, `categoryId`/`universityId` trỏ tới id có sẵn (hoặc thêm `Category`/`University` mới);
- viết `instructors`/`info`/`syllabus` bằng Markdown;
- thêm ít nhất 1 `cohort`; đặt `registrationDeadline` tương lai nếu muốn khoá lên homepage.

> Bài **Gỡ xuống** (`blog_posts.status = 'go_xuong'`, #166) không bao giờ có trong `BlogPost` của site — chỉ Trang quản trị thấy.

**Thêm 1 bài blog** — trên site thật: Trang quản trị → Bài viết (docs/admin.md → Bài viết). Dữ liệu seed: thêm object vào `blogPosts` trong `lib/data/blog.ts`:
- `slug` mới, `categoryId` thuộc 4 mục cố định, `publishedAt` ISO;
- viết `body` Markdown; đặt `hotOffer: true` nếu là bài `uu-dai` cần lên "Ưu đãi hot".
