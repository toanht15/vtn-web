CREATE TYPE "public"."career_banner_mode" AS ENUM('text', 'image');--> statement-breakpoint
CREATE TYPE "public"."class_journal_type" AS ENUM('Khai giảng', 'Bế giảng', 'Trao chứng chỉ', 'Buổi học');--> statement-breakpoint
CREATE TYPE "public"."course_status" AS ENUM('dang_tuyen', 'ngung_tuyen');--> statement-breakpoint
CREATE TYPE "public"."headbanner_page" AS ENUM('home', 'khoa-hoc', 'blog', 'lien-he', 'lop-hoc-thuc-te');--> statement-breakpoint
CREATE TABLE "blog_categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"label" text NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "blog_categories_slug_unique" UNIQUE("slug"),
	CONSTRAINT "blog_categories_slug_format" CHECK ("blog_categories"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
--> statement-breakpoint
CREATE TABLE "blog_post_hashtags" (
	"post_id" uuid NOT NULL,
	"hashtag_id" uuid NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "blog_post_hashtags_post_id_hashtag_id_pk" PRIMARY KEY("post_id","hashtag_id")
);
--> statement-breakpoint
CREATE TABLE "blog_posts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"category_id" uuid NOT NULL,
	"excerpt" text NOT NULL,
	"published_at" date NOT NULL,
	"image" text NOT NULL,
	"hot_offer" boolean DEFAULT false NOT NULL,
	"body" text NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "blog_posts_slug_unique" UNIQUE("slug"),
	CONSTRAINT "blog_posts_slug_format" CHECK ("blog_posts"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
--> statement-breakpoint
CREATE TABLE "career_banners" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"placement" text NOT NULL,
	"mode" "career_banner_mode" NOT NULL,
	"href" text NOT NULL,
	"image" text NOT NULL,
	"mobile_image" text NOT NULL,
	"label" text,
	"title" text,
	"label_scale" smallint,
	"title_scale" smallint,
	"alt" text,
	CONSTRAINT "career_banners_placement_unique" UNIQUE("placement"),
	CONSTRAINT "career_banners_mode_fields" CHECK (("career_banners"."mode" = 'text' AND "career_banners"."label" IS NOT NULL AND "career_banners"."title" IS NOT NULL AND "career_banners"."alt" IS NULL)
        OR ("career_banners"."mode" = 'image' AND "career_banners"."alt" IS NOT NULL AND "career_banners"."label" IS NULL AND "career_banners"."title" IS NULL
            AND "career_banners"."label_scale" IS NULL AND "career_banners"."title_scale" IS NULL)),
	CONSTRAINT "career_banners_label_scale_range" CHECK ("career_banners"."label_scale" IS NULL OR "career_banners"."label_scale" BETWEEN 70 AND 140),
	CONSTRAINT "career_banners_title_scale_range" CHECK ("career_banners"."title_scale" IS NULL OR "career_banners"."title_scale" BETWEEN 70 AND 140)
);
--> statement-breakpoint
CREATE TABLE "categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"label" text NOT NULL,
	"short_label" text,
	"listed" boolean DEFAULT true NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "categories_slug_unique" UNIQUE("slug"),
	CONSTRAINT "categories_slug_format" CHECK ("categories"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
--> statement-breakpoint
CREATE TABLE "class_journal_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"type" "class_journal_type" NOT NULL,
	"course_id" uuid NOT NULL,
	"cohort_id" uuid NOT NULL,
	"date" date NOT NULL,
	"place" text NOT NULL,
	"mode" text NOT NULL,
	"students" integer NOT NULL,
	"certificate" text NOT NULL,
	"title" text NOT NULL,
	"body" text NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "class_journal_entries_slug_unique" UNIQUE("slug"),
	CONSTRAINT "class_journal_entries_slug_format" CHECK ("class_journal_entries"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
	CONSTRAINT "class_journal_entries_students_non_negative" CHECK ("class_journal_entries"."students" >= 0)
);
--> statement-breakpoint
CREATE TABLE "class_journal_photos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entry_id" uuid NOT NULL,
	"src" text NOT NULL,
	"position" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "class_profile_stats" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"label" text NOT NULL,
	"short" text NOT NULL,
	"value" integer,
	"position" integer NOT NULL,
	CONSTRAINT "class_profile_stats_value_non_negative" CHECK ("class_profile_stats"."value" IS NULL OR "class_profile_stats"."value" >= 0)
);
--> statement-breakpoint
CREATE TABLE "cohorts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"course_id" uuid NOT NULL,
	"code" text NOT NULL,
	"start_date" date NOT NULL,
	"registration_deadline" date,
	"session_count" integer NOT NULL,
	"schedule" text NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "cohorts_course_code_unique" UNIQUE("course_id","code"),
	CONSTRAINT "cohorts_course_id_unique" UNIQUE("course_id","id"),
	CONSTRAINT "cohorts_session_count_positive" CHECK ("cohorts"."session_count" > 0)
);
--> statement-breakpoint
CREATE TABLE "courses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"category_id" uuid NOT NULL,
	"university_id" uuid NOT NULL,
	"status" "course_status" DEFAULT 'dang_tuyen' NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"summary" text NOT NULL,
	"image" text NOT NULL,
	"audience" text NOT NULL,
	"certificate" text NOT NULL,
	"instructors" text NOT NULL,
	"info" text NOT NULL,
	"syllabus" text NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "courses_slug_unique" UNIQUE("slug"),
	CONSTRAINT "courses_slug_format" CHECK ("courses"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
	CONSTRAINT "courses_featured_not_ngung_tuyen" CHECK (NOT ("courses"."featured" AND "courses"."status" = 'ngung_tuyen'))
);
--> statement-breakpoint
CREATE TABLE "faqs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"question" text NOT NULL,
	"answer" text NOT NULL,
	"position" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "hashtags" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	CONSTRAINT "hashtags_slug_unique" UNIQUE("slug"),
	CONSTRAINT "hashtags_slug_format" CHECK ("hashtags"."slug" ~ '^[a-z0-9]+$')
);
--> statement-breakpoint
CREATE TABLE "headbanner_slides" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"page" "headbanner_page" NOT NULL,
	"slug" text NOT NULL,
	"image" text NOT NULL,
	"mobile_image" text,
	"alt" text NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "headbanner_slides_page_slug_unique" UNIQUE("page","slug"),
	CONSTRAINT "headbanner_slides_slug_format" CHECK ("headbanner_slides"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
--> statement-breakpoint
CREATE TABLE "legal_documents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"updated_at" date NOT NULL,
	"summary" text NOT NULL,
	"body" text NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "legal_documents_slug_unique" UNIQUE("slug"),
	CONSTRAINT "legal_documents_slug_format" CHECK ("legal_documents"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
--> statement-breakpoint
CREATE TABLE "partner_badges" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"label" text NOT NULL,
	"size" integer NOT NULL,
	"background" text NOT NULL,
	"font_size" integer NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "partner_badges_size_positive" CHECK ("partner_badges"."size" > 0 AND "partner_badges"."font_size" > 0),
	CONSTRAINT "partner_badges_background_hex" CHECK ("partner_badges"."background" ~ '^#[0-9a-fA-F]{6}$')
);
--> statement-breakpoint
CREATE TABLE "site_settings" (
	"id" smallint PRIMARY KEY DEFAULT 1 NOT NULL,
	"company_name" text NOT NULL,
	"address" text NOT NULL,
	"hotline" text NOT NULL,
	"website" text NOT NULL,
	CONSTRAINT "site_settings_singleton" CHECK ("site_settings"."id" = 1)
);
--> statement-breakpoint
CREATE TABLE "social_links" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"label" text NOT NULL,
	"icon" text NOT NULL,
	"href" text NOT NULL,
	"is_placeholder" boolean DEFAULT false NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "social_links_slug_unique" UNIQUE("slug"),
	CONSTRAINT "social_links_slug_format" CHECK ("social_links"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
--> statement-breakpoint
CREATE TABLE "student_reviews" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"job" text NOT NULL,
	"course_id" uuid NOT NULL,
	"cohort_id" uuid NOT NULL,
	"date" date NOT NULL,
	"text" text NOT NULL,
	"consent" boolean NOT NULL,
	"position" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "universities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"short_name" text NOT NULL,
	"full_name" text NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "universities_slug_unique" UNIQUE("slug"),
	CONSTRAINT "universities_slug_format" CHECK ("universities"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
--> statement-breakpoint
ALTER TABLE "blog_post_hashtags" ADD CONSTRAINT "blog_post_hashtags_post_id_blog_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."blog_posts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "blog_post_hashtags" ADD CONSTRAINT "blog_post_hashtags_hashtag_id_hashtags_id_fk" FOREIGN KEY ("hashtag_id") REFERENCES "public"."hashtags"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "blog_posts" ADD CONSTRAINT "blog_posts_category_id_blog_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."blog_categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "class_journal_entries" ADD CONSTRAINT "class_journal_entries_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "class_journal_entries" ADD CONSTRAINT "class_journal_entries_cohort_fk" FOREIGN KEY ("course_id","cohort_id") REFERENCES "public"."cohorts"("course_id","id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "class_journal_photos" ADD CONSTRAINT "class_journal_photos_entry_id_class_journal_entries_id_fk" FOREIGN KEY ("entry_id") REFERENCES "public"."class_journal_entries"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cohorts" ADD CONSTRAINT "cohorts_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "courses" ADD CONSTRAINT "courses_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "courses" ADD CONSTRAINT "courses_university_id_universities_id_fk" FOREIGN KEY ("university_id") REFERENCES "public"."universities"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_reviews" ADD CONSTRAINT "student_reviews_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_reviews" ADD CONSTRAINT "student_reviews_cohort_fk" FOREIGN KEY ("course_id","cohort_id") REFERENCES "public"."cohorts"("course_id","id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "blog_post_hashtags_hashtag_idx" ON "blog_post_hashtags" USING btree ("hashtag_id");--> statement-breakpoint
CREATE INDEX "blog_posts_category_idx" ON "blog_posts" USING btree ("category_id");--> statement-breakpoint
CREATE INDEX "blog_posts_published_at_idx" ON "blog_posts" USING btree ("published_at");--> statement-breakpoint
CREATE INDEX "class_journal_entries_course_idx" ON "class_journal_entries" USING btree ("course_id");--> statement-breakpoint
CREATE INDEX "class_journal_photos_entry_idx" ON "class_journal_photos" USING btree ("entry_id");--> statement-breakpoint
CREATE UNIQUE INDEX "courses_one_featured_per_category" ON "courses" USING btree ("category_id") WHERE "courses"."featured";--> statement-breakpoint
CREATE INDEX "courses_category_idx" ON "courses" USING btree ("category_id");