# Mô hình dữ liệu — Khoá học & Blog

Toàn bộ nội dung tĩnh của site nằm trong `lib/data/`, kiểu dữ liệu trong [lib/types.ts](../lib/types.ts).
Các trang import qua barrel [lib/site-data.ts](../lib/site-data.ts) (`@/lib/site-data`). Không có CMS/API —
thêm/sửa nội dung chỉ bằng cách chỉnh các mảng trong `lib/data/`.

## Sơ đồ quan hệ

```
Category ─┐
          ├──< Course >── cohorts: Cohort[]   (Cohort lồng trong Course)
University ┘

BlogCategory ──< BlogPost
```

- `Course.categoryId` → `Category.id`
- `Course.universityId` → `University.id` (một khoá do **một** trường cấp chứng chỉ)
- `Cohort` là các đợt khai giảng, **lồng trực tiếp** trong `Course.cohorts`
- `BlogPost.categoryId` → `BlogCategory.id`

ID là **slug string kebab-case** (đọc được, dùng được cho URL), không dùng id số.

## Khoá học — `lib/data/courses.ts`

### `Category` / `University`
| Field | Kiểu | Ghi chú |
|---|---|---|
| `id` | string | slug, vd `"van-thu-luu-tru"`, `"nhan-van-hcm"` |
| `label` | string | (Category) tên hiển thị |
| `shortName` | string | (University) tên ngắn cho tab; có thể chứa `\n` để xuống dòng |
| `fullName` | string | (University) tên đầy đủ |

### `Course`
| Field | Kiểu | Ghi chú |
|---|---|---|
| `slug` | string | định danh khoá, dùng được cho URL tương lai |
| `title` | string | tên khoá |
| `categoryId` | string | → `Category.id` |
| `universityId` | string | → `University.id` |
| `summary` | string | mô tả ngắn (card, homepage) |
| `image` | string | URL ảnh |
| `registrationDeadline` | string (ISO `YYYY-MM-DD`) | **nếu ở tương lai → khoá hiển thị ở homepage kèm countdown** |
| `instructors` | **Markdown** | danh sách giảng viên |
| `info` | **Markdown** | "Thông tin khoá học": đối tượng, chứng chỉ, hình thức, **học phí** — viết tay |
| `syllabus` | **Markdown** | "Chương trình giảng dạy" |
| `cohorts` | `Cohort[]` | các đợt khai giảng |

### `Cohort` (lồng trong Course)
| Field | Kiểu | Ghi chú |
|---|---|---|
| `code` | string | mã khoá, vd `"K34"` |
| `startDate` | string (ISO) | ngày khai giảng (hiển thị "Dự kiến khai giảng …") |
| `schedule` | string (free text) | lịch học, vd `"14 buổi, 18g30 – 21g30, T2-4-6"` |

> **Lưu ý:** học phí và "chứng chỉ do trường … cấp" **viết tay trong `info`** (Markdown), không có field
> giá riêng và không tự suy từ `University`.

## Blog — `lib/data/blog.ts`

### `BlogCategory` — 4 mục cố định
`su-kien` (Sự kiện) · `uu-dai` (Ưu đãi) · `tin-tuc` (Tin tức) · `cong-dong` (Cộng đồng)

### `BlogPost`
| Field | Kiểu | Ghi chú |
|---|---|---|
| `slug` | string | định danh + URL `/blog/{slug}` |
| `title` | string | tiêu đề |
| `categoryId` | string | → `BlogCategory.id` |
| `excerpt` | string | tóm tắt (card) |
| `publishedAt` | string (ISO `YYYY-MM-DD`) | dùng để **sort mới nhất** |
| `image` | string | URL ảnh |
| `hotOffer?` | boolean | chỉ dùng cho bài `uu-dai`: hiển thị ở "Ưu đãi đang chạy" (home) + "Ưu đãi hot" (blog) |
| `body` | **Markdown** | nội dung bài viết |

## Dùng chung — `lib/data/site.ts`

- `companyInfo: CompanyInfo` — `{ name, address, hotline, website }`. Dùng cho khối "Mọi thông tin liên hệ"
  ở chi tiết khoá học và chi tiết blog.
- `navItems`, `partnerBadges`, `faqs`.

## Markdown

Các field Markdown render qua [components/site/markdown.tsx](../components/site/markdown.tsx)
(`react-markdown` + `remark-gfm`). Tailwind v4 không có `@tailwindcss/typography` nên style qua component
map; màu/cỡ chữ điều khiển bằng `className` của container (`<strong>` kế thừa màu để dùng được trên nền tối).

## Logic hiển thị (wiring)

- **Homepage** (`app/page.tsx`): khoá ở card "Khám phá khoá học" = khoá có `registrationDeadline` tương lai
  gần nhất; countdown đếm tới deadline đó. "Hôm nay có gì mới?" = `blogPosts` sort `publishedAt` desc,
  tab lọc theo category, lấy 6 bài. "Ưu đãi đang chạy" = `blogPosts` có `hotOffer`.
- **Khoá học** (`app/khoa-hoc/page.tsx`): chọn danh mục + trường + mã khoá → tìm `Course` khớp
  `categoryId + universityId` và `Cohort` theo `code`. "Khoá học liên quan" = course cùng `categoryId`.
- **Blog** (`app/blog/page.tsx`): tab từ `blogCategories`; hero = bài mới nhất; "Ưu đãi hot" = `hotOffer`.
- **Blog chi tiết** (`app/blog/[slug]/page.tsx`): tra `blogPosts` theo `slug` (`notFound()` nếu không có),
  render `body` Markdown; "Bài viết liên quan" = cùng `categoryId`.

## Cách thêm nội dung

**Thêm 1 khoá học** — thêm object vào `courses` trong `lib/data/courses.ts`:
- đặt `slug` mới, `categoryId`/`universityId` trỏ tới id có sẵn (hoặc thêm `Category`/`University` mới);
- viết `instructors`/`info`/`syllabus` bằng Markdown;
- thêm ít nhất 1 `cohort`; đặt `registrationDeadline` tương lai nếu muốn khoá lên homepage.

**Thêm 1 bài blog** — thêm object vào `blogPosts` trong `lib/data/blog.ts`:
- `slug` mới, `categoryId` thuộc 4 mục cố định, `publishedAt` ISO;
- viết `body` Markdown; đặt `hotOffer: true` nếu là bài `uu-dai` cần lên "Ưu đãi hot".
