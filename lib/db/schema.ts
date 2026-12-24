// Schema Postgres cho nội dung site (issue #127, plan §6). Thuật ngữ theo CONTEXT.md:
// Course = Khoá học, Cohort = Đợt, "Ngừng tuyển", "khoá đại diện", Nhật ký lớp học, Cảm nhận học viên.
//
// Quy ước:
// - Mỗi bảng có `id` uuid nội bộ để quan hệ không gãy khi đổi slug. ID công khai vẫn là `slug` (ADR-0006).
// - `position` giữ đúng thứ tự như file `lib/data` (thứ tự hiện trên site).
// - Ngày là `date` (chuỗi ISO YYYY-MM-DD), giống kiểu trong lib/types.ts.
// - Ràng buộc nghiệp vụ nằm trong DB khi được: khoá ngoại ON DELETE RESTRICT, partial unique index,
//   CHECK. Riêng "hotOffer chỉ cho chuyên mục Ưu đãi" cần nhìn sang bảng khác nên là trigger, viết tay
//   trong migration 0001 (drizzle-kit không sinh trigger).
//
// Đổi file này → `pnpm db:generate` để sinh migration mới, commit cả hai. CI kiểm tra không lệch.
import { sql } from "drizzle-orm"
import {
  type AnyPgColumn,
  boolean,
  check,
  date,
  foreignKey,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core"

import { DEFAULT_LEAD_STATUS, LEAD_CALLBACK_STATUSES, LEAD_STATUS_VALUES } from "@/lib/lead-status"
import { FOLD_FROM, FOLD_TO } from "../vn-fold"

/** Slug kebab-case: chữ thường không dấu, số, gạch nối đơn. */
const slugCheck = (name: string, column: AnyPgColumn) => check(name, sql`${column} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`)

const id = () => uuid("id").primaryKey().defaultRandom()
const position = () => integer("position").notNull()

// ── Khoá học ─────────────────────────────────────────────────────────────

export const categories = pgTable(
  "categories",
  {
    id: id(),
    slug: text("slug").notNull().unique(),
    label: text("label").notNull(),
    /** Tên ngắn chia dòng sẵn ("\n") cho thanh danh mục. */
    shortLabel: text("short_label"),
    /** false = không hiện trên thanh danh mục; khoá vẫn tìm được. */
    listed: boolean("listed").notNull().default(true),
    position: position(),
  },
  (t) => [slugCheck("categories_slug_format", t.slug)],
)

export const universities = pgTable(
  "universities",
  {
    id: id(),
    slug: text("slug").notNull().unique(),
    /** Tên ngắn cho tab, có thể chứa "\n". */
    shortName: text("short_name").notNull(),
    fullName: text("full_name").notNull(),
    position: position(),
  },
  (t) => [slugCheck("universities_slug_format", t.slug)],
)

/** Trạng thái tuyển sinh của khoá (CONTEXT.md → Ngừng tuyển). Khoá không xoá cứng, chỉ ngừng tuyển. */
export const courseStatus = pgEnum("course_status", ["dang_tuyen", "ngung_tuyen"])

export const courses = pgTable(
  "courses",
  {
    id: id(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    universityId: uuid("university_id")
      .notNull()
      .references(() => universities.id, { onDelete: "restrict" }),
    status: courseStatus("status").notNull().default("dang_tuyen"),
    /** Khoá đại diện của danh mục — tối đa 1 khoá / danh mục (index courses_one_featured_per_category). */
    featured: boolean("featured").notNull().default(false),
    summary: text("summary").notNull(),
    /** Ảnh có sẵn trong `public/` (khoá seed). Rỗng khi khoá dùng ảnh từ Thư viện ảnh (`image_media_id`). */
    image: text("image").notNull(),
    /** Ảnh từ Thư viện ảnh (#164); có thì site dùng ảnh này thay `image`. Ảnh đang dùng không xoá được. */
    imageMediaId: uuid("image_media_id").references((): AnyPgColumn => media.id, { onDelete: "restrict" }),
    /** Mô tả ảnh (alt) của ảnh từ Thư viện ảnh. */
    imageAlt: text("image_alt").notNull().default(""),
    /** Văn bản thuần — Đối tượng học. */
    audience: text("audience").notNull(),
    /** Văn bản thuần — Chứng chỉ (viết tay). */
    certificate: text("certificate").notNull(),
    /** Markdown. */
    instructors: text("instructors").notNull(),
    /** Markdown — hình thức, học phí. */
    info: text("info").notNull(),
    /** Markdown. */
    syllabus: text("syllabus").notNull(),
    position: position(),
  },
  (t) => [
    slugCheck("courses_slug_format", t.slug),
    uniqueIndex("courses_one_featured_per_category").on(t.categoryId).where(sql`${t.featured}`),
    // Khoá Ngừng tuyển rời dãy danh mục (CONTEXT.md) nên không thể là khoá đại diện.
    check("courses_featured_not_ngung_tuyen", sql`NOT (${t.featured} AND ${t.status} = 'ngung_tuyen')`),
    index("courses_category_idx").on(t.categoryId),
  ],
)

/** Đợt khai giảng của một khoá (CONTEXT.md → Cohort). Đợt đã qua vẫn giữ: nhật ký lớp học trỏ tới. */
export const cohorts = pgTable(
  "cohorts",
  {
    id: id(),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    /** Mã đợt, vd "K34". */
    code: text("code").notNull(),
    startDate: date("start_date").notNull(),
    registrationDeadline: date("registration_deadline"),
    sessionCount: integer("session_count").notNull(),
    /** Lịch học, free text. */
    schedule: text("schedule").notNull(),
    position: position(),
  },
  (t) => [
    unique("cohorts_course_code_unique").on(t.courseId, t.code),
    // Đích của khoá ngoại ghép (course_id, cohort_id) từ nhật ký / cảm nhận: buộc đợt thuộc đúng khoá.
    unique("cohorts_course_id_unique").on(t.courseId, t.id),
    check("cohorts_session_count_positive", sql`${t.sessionCount} > 0`),
  ],
)

// ── Blog ─────────────────────────────────────────────────────────────────

/** 5 chuyên mục cố định (CONTEXT.md → BlogPost). `uu-dai` là chuyên mục duy nhất được có hotOffer. */
export const blogCategories = pgTable(
  "blog_categories",
  {
    id: id(),
    slug: text("slug").notNull().unique(),
    label: text("label").notNull(),
    position: position(),
  },
  (t) => [slugCheck("blog_categories_slug_format", t.slug)],
)

/** Bài viết đang hiện trên site, hoặc đã Gỡ xuống (rời site, nội dung còn trong Trang quản trị — D18, #166). */
export const blogPostStatus = pgEnum("blog_post_status", ["dang_hien", "go_xuong"])

export const blogPosts = pgTable(
  "blog_posts",
  {
    id: id(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => blogCategories.id, { onDelete: "restrict" }),
    excerpt: text("excerpt").notNull(),
    publishedAt: date("published_at").notNull(),
    /** Ảnh có sẵn trong `public/` (bài seed); rỗng khi bài dùng ảnh Thư viện ảnh (`image_media_id`). */
    image: text("image").notNull(),
    /** Ảnh từ Thư viện ảnh (#166). */
    imageMediaId: uuid("image_media_id").references((): AnyPgColumn => media.id, { onDelete: "restrict" }),
    imageAlt: text("image_alt").notNull().default(""),
    /** `go_xuong` = Gỡ xuống: bài rời site (danh sách, trang bài, sitemap, Ô tìm kiếm) nhưng còn trong admin. */
    status: blogPostStatus("status").notNull().default("dang_hien"),
    /** Chỉ hợp lệ khi chuyên mục là `uu-dai` — trigger blog_posts_hot_offer_only_uu_dai (migration 0001). */
    hotOffer: boolean("hot_offer").notNull().default(false),
    /** Markdown. */
    body: text("body").notNull(),
    position: position(),
  },
  (t) => [
    slugCheck("blog_posts_slug_format", t.slug),
    index("blog_posts_category_idx").on(t.categoryId),
    index("blog_posts_published_at_idx").on(t.publishedAt),
  ],
)

/** Hashtag gắn tay cho bài viết, lưu không có dấu # (vd "nvsp"). */
export const hashtags = pgTable(
  "hashtags",
  {
    id: id(),
    slug: text("slug").notNull().unique(),
  },
  (t) => [check("hashtags_slug_format", sql`${t.slug} ~ '^[a-z0-9]+$'`)],
)

export const blogPostHashtags = pgTable(
  "blog_post_hashtags",
  {
    postId: uuid("post_id")
      .notNull()
      .references(() => blogPosts.id, { onDelete: "cascade" }),
    hashtagId: uuid("hashtag_id")
      .notNull()
      .references(() => hashtags.id, { onDelete: "restrict" }),
    position: position(),
  },
  (t) => [primaryKey({ columns: [t.postId, t.hashtagId] }), index("blog_post_hashtags_hashtag_idx").on(t.hashtagId)],
)

// ── Lớp học thực tế ──────────────────────────────────────────────────────

export const classJournalType = pgEnum("class_journal_type", ["Khai giảng", "Bế giảng", "Trao chứng chỉ", "Buổi học"])

/** Nhật ký đang hiện trên site, hoặc đã Gỡ xuống (rời site, nội dung còn trong Trang quản trị — D18, #197). */
export const classJournalStatus = pgEnum("class_journal_status", ["dang_hien", "go_xuong"])

/**
 * Nhật ký lớp học — sự kiện thật của một lớp. Phải trỏ tới khoá + đợt có thật:
 * khoá ngoại ghép (course_id, cohort_id) → cohorts(course_id, id) buộc đợt thuộc đúng khoá đó.
 * ON DELETE RESTRICT: không xoá được khoá / đợt còn nhật ký trỏ tới (chỉ Ngừng tuyển được).
 */
export const classJournalEntries = pgTable(
  "class_journal_entries",
  {
    id: id(),
    slug: text("slug").notNull().unique(),
    type: classJournalType("type").notNull(),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "restrict" }),
    cohortId: uuid("cohort_id").notNull(),
    date: date("date").notNull(),
    place: text("place").notNull(),
    /** Hình thức học, vd "Trực tuyến qua Google Meet". */
    mode: text("mode").notNull(),
    students: integer("students").notNull(),
    certificate: text("certificate").notNull(),
    title: text("title").notNull(),
    /** Markdown. */
    body: text("body").notNull(),
    /** `go_xuong` = Gỡ xuống: nhật ký rời site (Lớp học thực tế, trang nhật ký, trang chủ, sitemap), còn trong admin. */
    status: classJournalStatus("status").notNull().default("dang_hien"),
    position: position(),
  },
  (t) => [
    slugCheck("class_journal_entries_slug_format", t.slug),
    foreignKey({
      name: "class_journal_entries_cohort_fk",
      columns: [t.courseId, t.cohortId],
      foreignColumns: [cohorts.courseId, cohorts.id],
    }).onDelete("restrict"),
    check("class_journal_entries_students_non_negative", sql`${t.students} >= 0`),
    index("class_journal_entries_course_idx").on(t.courseId),
  ],
)

export const classJournalPhotos = pgTable(
  "class_journal_photos",
  {
    id: id(),
    entryId: uuid("entry_id")
      .notNull()
      .references(() => classJournalEntries.id, { onDelete: "cascade" }),
    /** Ảnh tĩnh có sẵn trong `public/` (dữ liệu seed, trước Thư viện ảnh). */
    src: text("src"),
    /** Ảnh từ Thư viện ảnh (#167). Đúng một trong `src` / `media_id` (CHECK `class_journal_photos_source`). */
    mediaId: uuid("media_id").references(() => media.id, { onDelete: "restrict" }),
    /**
     * Alt riêng của ảnh (#197). Ảnh Thư viện bắt buộc có (CHECK `class_journal_photos_media_alt`); ảnh tĩnh của
     * seed để trống thì site dùng alt mặc định "<tiêu đề> — ảnh N".
     */
    alt: text("alt").notNull().default(""),
    position: position(),
  },
  // Không UNIQUE (entry_id, position): kéo thả đổi thứ tự cập nhật từng dòng sẽ trùng vị trí giữa chừng.
  (t) => [
    index("class_journal_photos_entry_idx").on(t.entryId),
    check("class_journal_photos_source", sql`(${t.src} IS NULL) <> (${t.mediaId} IS NULL)`),
    check("class_journal_photos_media_alt", sql`${t.mediaId} IS NULL OR btrim(${t.alt}) <> ''`),
  ],
)

/** Cảm nhận học viên — chỉ đăng khi học viên đã đồng ý (`consent`). Trỏ tới khoá + đợt như nhật ký. */
export const studentReviews = pgTable(
  "student_reviews",
  {
    id: id(),
    /** Tên viết tắt, vd "Chị N.T.H". */
    name: text("name").notNull(),
    job: text("job").notNull(),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "restrict" }),
    cohortId: uuid("cohort_id").notNull(),
    date: date("date").notNull(),
    text: text("text").notNull(),
    /**
     * Học viên đã đồng ý đăng. Bắt buộc khai báo, không có giá trị mặc định. Cảm nhận chưa được đồng ý chỉ được
     * nằm trong nháp (bảng `drafts`), không lên bảng này (CHECK `student_reviews_consent_given`, #167).
     */
    consent: boolean("consent").notNull(),
    position: position(),
  },
  (t) => [
    check("student_reviews_consent_given", sql`${t.consent}`),
    foreignKey({
      name: "student_reviews_cohort_fk",
      columns: [t.courseId, t.cohortId],
      foreignColumns: [cohorts.courseId, cohorts.id],
    }).onDelete("restrict"),
  ],
)

/** Số liệu khối giới thiệu VTN (CLASS-03). `value` null = VTN chưa cung cấp. */
export const classProfileStats = pgTable(
  "class_profile_stats",
  {
    id: id(),
    label: text("label").notNull(),
    short: text("short").notNull(),
    value: integer("value"),
    position: position(),
  },
  (t) => [check("class_profile_stats_value_non_negative", sql`${t.value} IS NULL OR ${t.value} >= 0`)],
)

// ── Banner ───────────────────────────────────────────────────────────────

/** Trang có Headbanner (mọi trang trừ Giới thiệu; Bài viết dùng chung banner Blog). */
export const headbannerPage = pgEnum("headbanner_page", ["home", "khoa-hoc", "blog", "lien-he", "lop-hoc-thuc-te"])

/**
 * Headbanner của từng trang (#168): `<h1>` ẩn mang đúng headline in trong ảnh (CONTEXT.md → Headbanner).
 * Một dòng mỗi trang; `id` là id của mục "headbanner" trong Nháp / Xuất bản (drafts, revisions).
 * `title` rỗng = trang đã có `<h1>` thật (Blog).
 */
export const headbannerPages = pgTable("headbanner_pages", {
  id: id(),
  page: headbannerPage("page").notNull().unique(),
  title: text("title").notNull(),
})

/**
 * Ảnh của banner: hoặc đường dẫn ảnh tĩnh có sẵn trong `public/` (`image`), hoặc ảnh từ Thư viện ảnh
 * (`image_media_id`, #162/#168) — đúng một trong hai.
 */
export const headbannerSlides = pgTable(
  "headbanner_slides",
  {
    id: id(),
    page: headbannerPage("page").notNull(),
    slug: text("slug").notNull(),
    /** Ảnh website/tablet: đường dẫn trong public/. */
    image: text("image"),
    /** Ảnh website/tablet từ Thư viện ảnh. */
    imageMediaId: uuid("image_media_id").references(() => media.id, { onDelete: "restrict" }),
    /** Ảnh riêng cho điện thoại (≤ 767px): đường dẫn trong public/. */
    mobileImage: text("mobile_image"),
    /** Ảnh điện thoại từ Thư viện ảnh. */
    mobileImageMediaId: uuid("mobile_image_media_id").references(() => media.id, { onDelete: "restrict" }),
    /** Phải khớp chữ đã bake trong ảnh. Rỗng = ảnh trang trí. */
    alt: text("alt").notNull(),
    /** Bấm slide dẫn tới đâu; NULL = slide không phải link. */
    href: text("href"),
    position: position(),
  },
  (t) => [
    unique("headbanner_slides_page_slug_unique").on(t.page, t.slug),
    slugCheck("headbanner_slides_slug_format", t.slug),
    check("headbanner_slides_image_source", sql`(${t.image} IS NULL) <> (${t.imageMediaId} IS NULL)`),
    check("headbanner_slides_mobile_image_source", sql`${t.mobileImage} IS NULL OR ${t.mobileImageMediaId} IS NULL`),
  ],
)

/** Chế độ Banner nghề nghiệp: "Hình + chữ" (`text`) hoặc "Chỉ hình" (`image`). */
export const careerBannerMode = pgEnum("career_banner_mode", ["text", "image"])

/** Banner nghề nghiệp (HOME-07). Hiện chỉ có một chỗ đặt: `placement = 'home'`. */
export const careerBanners = pgTable(
  "career_banners",
  {
    id: id(),
    placement: text("placement").notNull().unique(),
    mode: careerBannerMode("mode").notNull(),
    href: text("href").notNull(),
    /** Ảnh website/tablet 1920×384: đường dẫn trong public/ hoặc (`image_media_id`) ảnh từ Thư viện ảnh. */
    image: text("image"),
    imageMediaId: uuid("image_media_id").references(() => media.id, { onDelete: "restrict" }),
    /** Ảnh điện thoại 1080×1080: đường dẫn trong public/ hoặc (`mobile_image_media_id`) ảnh từ Thư viện ảnh. */
    mobileImage: text("mobile_image"),
    mobileImageMediaId: uuid("mobile_image_media_id").references(() => media.id, { onDelete: "restrict" }),
    /** Chế độ text. */
    label: text("label"),
    /** Chế độ text — tối đa 2 dòng, xuống dòng bằng "\n". */
    title: text("title"),
    /** Chế độ text — cỡ nhãn % (70–140). */
    labelScale: smallint("label_scale"),
    /** Chế độ text — cỡ tiêu đề % (70–140). */
    titleScale: smallint("title_scale"),
    /** Chế độ image — mô tả đúng chữ trong ảnh. */
    alt: text("alt"),
  },
  (t) => [
    // Mỗi chế độ có đúng bộ field của nó (giống union CareerBanner trong lib/career-banner.ts).
    check(
      "career_banners_mode_fields",
      sql`(${t.mode} = 'text' AND ${t.label} IS NOT NULL AND ${t.title} IS NOT NULL AND ${t.alt} IS NULL)
        OR (${t.mode} = 'image' AND ${t.alt} IS NOT NULL AND ${t.label} IS NULL AND ${t.title} IS NULL
            AND ${t.labelScale} IS NULL AND ${t.titleScale} IS NULL)`,
    ),
    check("career_banners_label_scale_range", sql`${t.labelScale} IS NULL OR ${t.labelScale} BETWEEN 70 AND 140`),
    check("career_banners_title_scale_range", sql`${t.titleScale} IS NULL OR ${t.titleScale} BETWEEN 70 AND 140`),
    check("career_banners_image_source", sql`(${t.image} IS NULL) <> (${t.imageMediaId} IS NULL)`),
    check("career_banners_mobile_image_source", sql`(${t.mobileImage} IS NULL) <> (${t.mobileImageMediaId} IS NULL)`),
  ],
)

// ── Cài đặt site ─────────────────────────────────────────────────────────

/** Một dòng duy nhất (id = 1): thông tin công ty. */
export const siteSettings = pgTable(
  "site_settings",
  {
    id: smallint("id").primaryKey().default(1),
    companyName: text("company_name").notNull(),
    address: text("address").notNull(),
    /** Số Phòng Đào tạo, chỉ số (vd "038.260.2840") — link `tel:` bỏ dấu chấm, khoảng trắng. */
    hotline: text("hotline").notNull(),
    website: text("website").notNull(),
    // #169 — trước đây viết cứng trong footer / trang Liên hệ / popup Gọi lại.
    /** Email hỗ trợ (footer). */
    email: text("email").notNull(),
    /** Link Zalo tư vấn (popup Gọi lại, mở trên điện thoại). */
    zaloUrl: text("zalo_url").notNull(),
    /** Trụ sở chính (footer, trang Liên hệ). */
    headOffice: text("head_office").notNull(),
    /** Văn phòng nhận hồ sơ online — mỗi dòng một dòng hiện ở footer. */
    officeAddress: text("office_address").notNull(),
    /** Liên hệ Hợp tác tuyển sinh (footer). */
    partnerPhone: text("partner_phone").notNull(),
    partnerEmail: text("partner_email").notNull(),
    // #198 — trước đây viết cứng trong footer (Thông tin doanh nghiệp).
    /** Tên pháp nhân đầy đủ, vd "Công ty TNHH Giáo dục Việt Tinh Nguyên". */
    legalName: text("legal_name").notNull(),
    /** Mã số thuế (10 chữ số, hoặc 10 chữ số + "-" + 3 chữ số chi nhánh). */
    taxCode: text("tax_code").notNull(),
    /** Tên thương hiệu (footer: Tên thương hiệu, © Copyright). */
    brandName: text("brand_name").notNull(),
  },
  (t) => [check("site_settings_singleton", sql`${t.id} = 1`)],
)

export const socialLinks = pgTable(
  "social_links",
  {
    id: id(),
    slug: text("slug").notNull().unique(),
    label: text("label").notNull(),
    icon: text("icon").notNull(),
    /** Rỗng = chưa có URL thật, icon không render. */
    href: text("href").notNull(),
    /** Link tạm (trỏ nội bộ) trong khi chờ URL thật. */
    isPlaceholder: boolean("is_placeholder").notNull().default(false),
    position: position(),
  },
  (t) => [slugCheck("social_links_slug_format", t.slug)],
)

export const faqs = pgTable("faqs", {
  id: id(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  position: position(),
})

export const partnerBadges = pgTable(
  "partner_badges",
  {
    id: id(),
    label: text("label").notNull(),
    size: integer("size").notNull(),
    background: text("background").notNull(),
    fontSize: integer("font_size").notNull(),
    position: position(),
  },
  (t) => [
    check("partner_badges_size_positive", sql`${t.size} > 0 AND ${t.fontSize} > 0`),
    check("partner_badges_background_hex", sql`${t.background} ~ '^#[0-9a-fA-F]{6}$'`),
  ],
)

/** Trang pháp lý (Chính sách bảo mật, Điều khoản sử dụng) — route `/<slug>`. */
export const legalDocuments = pgTable(
  "legal_documents",
  {
    id: id(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    updatedAt: date("updated_at").notNull(),
    /** Một câu tóm tắt — meta description. */
    summary: text("summary").notNull(),
    /** Markdown. */
    body: text("body").notNull(),
    position: position(),
  },
  (t) => [slugCheck("legal_documents_slug_format", t.slug)],
)

// ── Hệ thống ─────────────────────────────────────────────────────────────

/**
 * Bộ đếm rate-limit theo IP cho `/api/chat` và `/api/lead` (#130, plan §8.3). Cửa sổ cố định: mỗi
 * (scope, đầu cửa sổ, khách) một dòng, `hits` tăng nguyên tử bằng upsert. `key` là mã băm của IP, không
 * phải IP thô. Lượt đếm nào (của bất kỳ scope nào) cũng xoá mọi dòng đã quá `expires_at`
 * (lib/db/rate-limit.ts), nên bảng chỉ giữ các cửa sổ còn hiệu lực — kể cả khi scope bị tắt hay đổi cửa sổ.
 */
export const rateLimits = pgTable(
  "rate_limits",
  {
    /** "chat" | "lead" | "sign-in" — RateLimitScope trong lib/rate-limit.ts. */
    scope: text("scope").notNull(),
    windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
    key: text("key").notNull(),
    hits: integer("hits").notNull().default(1),
    /** Hết cửa sổ: đầu cửa sổ + độ dài cửa sổ. */
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.scope, t.windowStart, t.key] }), index("rate_limits_expires_at_idx").on(t.expiresAt)],
)

// ── Trang quản trị: đăng nhập (Better Auth, #155) ────────────────────────
//
// Bốn bảng theo mô hình của Better Auth (user / session / account / verification), đặt tên số nhiều như
// các bảng khác (`usePlural` trong lib/admin-kit/auth). Tên cột (camelCase trong TS) là tên trường mà
// Better Auth đọc/ghi — đừng đổi tên khoá TS. Mật khẩu chỉ nằm ở `accounts.password` dưới dạng băm (scrypt
// của Better Auth); app không tự băm hay so mật khẩu.

/** Vai trò trong Trang quản trị (plan §7.3, mặc định theo O5 — chờ owner). Nhãn tiếng Việt: lib/admin/roles.ts. */
export const userRole = pgEnum("user_role", ["admin", "editor"])

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date())

/** Người dùng Trang quản trị (Quản trị viên, Biên tập viên). Không có trang đăng ký công khai. */
export const users = pgTable("users", {
  id: id(),
  name: text("name").notNull(),
  /** Better Auth lưu email đã chuyển chữ thường. */
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  role: userRole("role").notNull().default("editor"),
  /**
   * Lúc Quản trị viên khoá tài khoản (#160); null = đang hoạt động. Bị khoá thì không tạo được phiên mới
   * (lib/admin-kit/auth/create-auth.ts) và mọi phiên đang mở bị xoá ngay lúc khoá.
   */
  lockedAt: timestamp("locked_at", { withTimezone: true }),
  /** Màu giao diện Trang quản trị người này chọn (ADMIN_THEMES, lib/admin/theme.ts). */
  adminTheme: text("admin_theme").notNull().default("tim"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [check("users_admin_theme_known", sql`${t.adminTheme} IN ('tim', 'bien', 'la', 'dem')`)])

/** Phiên đăng nhập. Cookie chỉ giữ `token` đã ký; xoá dòng = đăng xuất phiên đó. */
export const sessions = pgTable(
  "sessions",
  {
    id: id(),
    token: text("token").notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("sessions_user_id_idx").on(t.userId)],
)

/** Cách đăng nhập của người dùng. Hiện chỉ có `providerId = "credential"` (email + mật khẩu băm). */
export const accounts = pgTable(
  "accounts",
  {
    id: id(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
    scope: text("scope"),
    password: text("password"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("accounts_user_id_idx").on(t.userId)],
)

/**
 * Mã dùng một lần (đặt lại mật khẩu, lời mời — #160). `identifier` = `reset-password:<mã>` đã băm SHA-256
 * (Better Auth `verification.storeIdentifier: "hashed"`): lộ bảng này không lộ link còn hạn. `value` = id
 * người dùng. Dùng xong (đặt mật khẩu) thì dòng bị xoá.
 */
export const verifications = pgTable(
  "verifications",
  {
    id: id(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("verifications_identifier_idx").on(t.identifier)],
)

// ── Lead (ADR-0010) ──────────────────────────────────────────────────────

/**
 * Lead (CONTEXT.md → Lead): mỗi lần gửi form là một dòng, kể cả cùng SĐT gửi lại (D19). Ghi ở đây TRƯỚC;
 * việc chép sang Google Sheet đi qua `outbox` (ADR-0010). Giá trị lưu nguyên văn (đã validate,
 * `validateLead`) — chỉ bản chép sang Sheet mới bọc chống chèn công thức. `policy_version` +
 * `consent_shown_at` là bằng chứng đồng ý xử lý dữ liệu (D22).
 */
export const leads = pgTable(
  "leads",
  {
    id: id(),
    name: text("name").notNull(),
    /** Họ tên không dấu, chữ thường, Postgres tự tính: ô tìm Lead khỏi bỏ dấu từng dòng mỗi lần tìm. */
    nameFolded: text("name_folded").generatedAlwaysAs(sql.raw(`lower(translate("name", '${FOLD_FROM}', '${FOLD_TO}'))`)),
    phone: text("phone").notNull(),
    /** YYYY-MM-DD. */
    birthday: date("birthday"),
    gender: text("gender"),
    email: text("email"),
    /** Khoá quan tâm (tên khoá như khách thấy trên form). */
    course: text("course"),
    /** Nguồn: "trang · vị trí nút · bài". */
    source: text("source").notNull(),
    /**
     * Trạng thái xử lý (O6). Là `text` + CHECK sinh từ cấu hình `LEAD_STATUSES` (lib/lead-status.ts), không
     * phải enum: owner đổi bộ trạng thái thì chỉ sửa cấu hình + một migration nhỏ.
     */
    status: text("status").notNull().default(DEFAULT_LEAD_STATUS),
    /** Ghi chú của Tư vấn viên (bản hiện tại; các lần sửa nằm ở `audit_log`, #171). */
    note: text("note").notNull().default(""),
    /** Hẹn gọi lại: giờ Tư vấn viên định gọi tiếp. Chỉ đi cùng `LEAD_CALLBACK_STATUSES`. */
    callBackAt: timestamp("call_back_at", { withTimezone: true }),
    /** Ngày cập nhật (`updated_at`) của Chính sách bảo mật đang hiện khi khách gửi. */
    policyVersion: text("policy_version").notNull(),
    /** Lúc form (kèm dòng `LeadConsent`) hiện ra với khách; không có thì bằng lúc nhận. */
    consentShownAt: timestamp("consent_shown_at", { withTimezone: true }).notNull(),
    receivedAt: timestamp("received_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    // Nhóm các Lead cùng SĐT (D19), mới nhất trước.
    index("leads_phone_received_at_idx").on(t.phone, t.receivedAt.desc()),
    index("leads_received_at_idx").on(t.receivedAt.desc()),
    index("leads_call_back_at_idx").on(t.callBackAt).where(sql`${t.callBackAt} IS NOT NULL`),
    check("leads_phone_format", sql`${t.phone} ~ '^[0-9]{9,11}$'`),
    check(
      "leads_call_back_status",
      sql`${t.callBackAt} IS NULL OR ${t.status} IN (${sql.raw(LEAD_CALLBACK_STATUSES.map((value) => `'${value}'`).join(", "))})`,
    ),
    check(
      "leads_status_valid",
      sql`${t.status} IN (${sql.raw(LEAD_STATUS_VALUES.map((value) => `'${value}'`).join(", "))})`,
    ),
  ],
)

// ── Outbox ───────────────────────────────────────────────────────────────

/** pending: chờ chạy (hoặc chờ thử lại) · done: xong · dead: hết số lần thử, cần người xem (docs/ops/outbox.md). */
export const outboxStatus = pgEnum("outbox_status", ["pending", "done", "dead"])

/**
 * Việc nền ghi cùng transaction với dữ liệu sinh ra nó, worker (`pnpm worker`, lib/outbox-worker.ts) chạy
 * sau và thử lại có backoff. Không biết gì về Lead: `topic` chọn handler ("lead.sheet", "lead.email"
 * — #170), `payload` chỉ nên chứa khoá (vd id Lead), handler tự đọc dữ liệu mới nhất.
 * `dedupe_key` duy nhất → ghi lại cùng một việc không tạo dòng thứ hai.
 */
export const outbox = pgTable(
  "outbox",
  {
    id: id(),
    topic: text("topic").notNull(),
    payload: jsonb("payload").notNull(),
    dedupeKey: text("dedupe_key").notNull().unique(),
    status: outboxStatus("status").notNull().default("pending"),
    /** Số lần worker đã nhận việc (kể cả lần đang chạy). */
    attempts: integer("attempts").notNull().default(0),
    /** Sớm nhất lúc nào được chạy (lần đầu hoặc lần thử lại kế tiếp). */
    runAt: timestamp("run_at", { withTimezone: true }).notNull().defaultNow(),
    /** Worker đang giữ việc tới lúc này; quá hạn (worker chết giữa chừng) thì worker khác nhận lại. */
    lockedUntil: timestamp("locked_until", { withTimezone: true }),
    /** Lỗi gần nhất — không chứa dữ liệu khách. */
    lastError: text("last_error"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    doneAt: timestamp("done_at", { withTimezone: true }),
  },
  (t) => [
    // Câu nhận việc chỉ quét việc pending, theo run_at.
    index("outbox_pending_run_at_idx").on(t.runAt).where(sql`${t.status} = 'pending'`),
    check("outbox_attempts_non_negative", sql`${t.attempts} >= 0`),
  ],
)

// ── Nháp / Xuất bản (#161, plan §7.2) ────────────────────────────────────
//
// Bảng typed ở trên (categories, universities, courses…) chỉ giữ bản đang chạy trên site. Bản đang soạn
// nằm ở `drafts`; mỗi lần Xuất bản chụp một ảnh vào `revisions` và ghi một dòng `audit_log`. Cơ chế ở
// lib/admin-kit/publishing, cấu hình từng loại mục ở lib/admin/entities.
//
// `entity_type` là tên loại mục ("category", "university"…, xem lib/admin/entities); `entity_id` là `id`
// uuid của dòng trong bảng typed — mục mới tạo được cấp id ngay từ lần Lưu nháp đầu, Xuất bản dùng lại id
// đó. Không có khoá ngoại sang bảng typed (một cột trỏ tới nhiều bảng); xoá mục thì code xoá nháp cùng.

/** Bản nháp: mỗi mục tối đa một nháp. `version` tăng mỗi lần lưu — lưu đè bản cũ hơn bị từ chối. */
export const drafts = pgTable(
  "drafts",
  {
    id: id(),
    entityType: text("entity_type").notNull(),
    entityId: uuid("entity_id").notNull(),
    data: jsonb("data").notNull(),
    version: integer("version").notNull().default(1),
    updatedBy: uuid("updated_by").references(() => users.id, { onDelete: "set null" }),
    updatedAt: updatedAt(),
  },
  (t) => [
    unique("drafts_entity_unique").on(t.entityType, t.entityId),
    check("drafts_version_positive", sql`${t.version} > 0`),
  ],
)

/** Ảnh chụp mỗi lần Xuất bản (Lịch sử, #163). `changed_fields`: tên trường đổi so với bản trước. */
export const revisions = pgTable(
  "revisions",
  {
    id: id(),
    entityType: text("entity_type").notNull(),
    entityId: uuid("entity_id").notNull(),
    data: jsonb("data").notNull(),
    changedFields: text("changed_fields").array().notNull(),
    publishedBy: uuid("published_by").references(() => users.id, { onDelete: "set null" }),
    publishedAt: timestamp("published_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("revisions_entity_idx").on(t.entityType, t.entityId, t.publishedAt)],
)

/**
 * Nhật ký hoạt động: ai làm gì, lúc nào. `actor_name` chụp lại tên lúc làm, để dòng cũ vẫn đọc được khi
 * người dùng bị xoá (`actor_id` → null). `detail`: dữ liệu riêng của hành động (vd các trường đổi).
 */
export const auditLog = pgTable(
  "audit_log",
  {
    id: id(),
    actorId: uuid("actor_id").references(() => users.id, { onDelete: "set null" }),
    actorName: text("actor_name").notNull(),
    action: text("action").notNull(),
    entityType: text("entity_type").notNull(),
    /**
     * Mục bị tác động. NULL = thao tác hàng loạt không thuộc mục nào — hiện chỉ có Xuất CSV Lead (#199,
     * `action = 'export'`, `entity_type = 'lead'`): quy tắc xoá Lead (O7) xoá theo `entity_id` nên không đụng tới nó.
     */
    entityId: uuid("entity_id"),
    /** Tên mục lúc làm (dòng nhật ký vẫn đọc được sau khi mục bị xoá). */
    entityLabel: text("entity_label").notNull(),
    detail: jsonb("detail"),
    at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("audit_log_at_idx").on(t.at), index("audit_log_entity_idx").on(t.entityType, t.entityId)],
)

// ── Thư viện ảnh (#162, plan §6) ─────────────────────────────────────────
//
// Mỗi ảnh upload qua Trang quản trị được sharp chuyển thành WebP + AVIF ở vài chiều rộng (lib/admin-kit/
// media). File nằm ở lớp lưu trữ chung (ổ đĩa local hoặc S3/R2 sau này), DB chỉ giữ khoá (`key`) của từng
// biến thể. Đường dẫn công khai ổn định: `/media/<key>` (lib/media.ts).

/** Một biến thể đã lưu: `{ key, width, height, format: "webp" | "avif", bytes }`. */
export type MediaVariantRow = { key: string; width: number; height: number; format: "webp" | "avif"; bytes: number }

export const media = pgTable(
  "media",
  {
    id: id(),
    /** Tiền tố khoá của mọi biến thể trên lớp lưu trữ (= id, để xoá cả thư mục một lần). */
    key: text("key").notNull().unique(),
    /** Tên file gốc lúc upload (để tìm). */
    filename: text("filename").notNull(),
    /** Định dạng file gốc (jpeg, png, webp…); file gốc không được giữ lại. */
    sourceFormat: text("source_format").notNull(),
    /** Dung lượng file gốc (byte). */
    sourceBytes: integer("source_bytes").notNull(),
    /** Kích thước ảnh gốc (đã xoay theo EXIF). */
    width: integer("width").notNull(),
    height: integer("height").notNull(),
    variants: jsonb("variants").$type<MediaVariantRow[]>().notNull(),
    /** Alt mặc định, điền sẵn khi chọn ảnh; mỗi nơi dùng vẫn có alt riêng. Rỗng = chưa đặt. */
    alt: text("alt").notNull().default(""),
    uploadedBy: uuid("uploaded_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: createdAt(),
  },
  (t) => [
    index("media_created_at_idx").on(t.createdAt),
    check("media_size_positive", sql`${t.width} > 0 AND ${t.height} > 0 AND ${t.sourceBytes} > 0`),
  ],
)

/**
 * Nơi đang dùng một ảnh: mỗi trường ảnh của một mục đã xuất bản là một dòng. Màn nào lưu ảnh (Banner,
 * Khoá học…) ghi lại các dòng của mục khi Xuất bản và xoá khi xoá mục (`setMediaUsages` ở lib/admin/media).
 * Khoá ngoại RESTRICT: DB tự chặn xoá ảnh còn dòng ở đây; màn Thư viện ảnh đọc bảng này để liệt kê nơi dùng.
 */
export const mediaUsages = pgTable(
  "media_usages",
  {
    mediaId: uuid("media_id")
      .notNull()
      .references(() => media.id, { onDelete: "restrict" }),
    /** Loại mục, như `drafts.entity_type` ("category", "headbanner"…). */
    entityType: text("entity_type").notNull(),
    entityId: uuid("entity_id").notNull(),
    /** Tên trường trong dữ liệu của mục, vd "image", "mobileImage". */
    field: text("field").notNull(),
  },
  (t) => [
    primaryKey({ name: "media_usages_pk", columns: [t.mediaId, t.entityType, t.entityId, t.field] }),
    index("media_usages_entity_idx").on(t.entityType, t.entityId),
  ],
)

// ---- Chuyển hướng (#165) ----

/**
 * Chuyển hướng 308 từ đường dẫn cũ của một trang sang đường dẫn hiện tại. Xuất bản một Khoá học / Bài viết
 * với slug mới tự thêm dòng ở đây (lib/db/redirects.ts → `syncRedirect`, cùng transaction). Bảng luôn ở dạng
 * rút gọn: `to_path` là đường dẫn đang sống, không bao giờ là `from_path` của dòng khác (không có chuỗi
 * A→B→C, không vòng). Site chỉ tra bảng khi đường dẫn không còn trang nào (`getRedirect` ở lib/content.ts).
 */
export const redirects = pgTable(
  "redirects",
  {
    /** Đường dẫn cũ, tính từ gốc site, vd `/khoa-hoc/ten-cu`. */
    fromPath: text("from_path").primaryKey(),
    /** Đường dẫn hiện tại, vd `/khoa-hoc/ten-moi`. */
    toPath: text("to_path").notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("redirects_to_path_idx").on(t.toPath),
    check("redirects_not_self", sql`${t.fromPath} <> ${t.toPath}`),
    check("redirects_paths_absolute", sql`${t.fromPath} LIKE '/%' AND ${t.toPath} LIKE '/%'`),
  ],
)
