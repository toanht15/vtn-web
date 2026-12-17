CREATE TABLE "headbanner_pages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"page" "headbanner_page" NOT NULL,
	"title" text NOT NULL,
	CONSTRAINT "headbanner_pages_page_unique" UNIQUE("page")
);
--> statement-breakpoint
ALTER TABLE "career_banners" ALTER COLUMN "image" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "career_banners" ALTER COLUMN "mobile_image" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "headbanner_slides" ALTER COLUMN "image" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "career_banners" ADD COLUMN "image_media_id" uuid;--> statement-breakpoint
ALTER TABLE "career_banners" ADD COLUMN "mobile_image_media_id" uuid;--> statement-breakpoint
ALTER TABLE "headbanner_slides" ADD COLUMN "image_media_id" uuid;--> statement-breakpoint
ALTER TABLE "headbanner_slides" ADD COLUMN "mobile_image_media_id" uuid;--> statement-breakpoint
ALTER TABLE "headbanner_slides" ADD COLUMN "href" text;--> statement-breakpoint
ALTER TABLE "career_banners" ADD CONSTRAINT "career_banners_image_media_id_media_id_fk" FOREIGN KEY ("image_media_id") REFERENCES "public"."media"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "career_banners" ADD CONSTRAINT "career_banners_mobile_image_media_id_media_id_fk" FOREIGN KEY ("mobile_image_media_id") REFERENCES "public"."media"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "headbanner_slides" ADD CONSTRAINT "headbanner_slides_image_media_id_media_id_fk" FOREIGN KEY ("image_media_id") REFERENCES "public"."media"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "headbanner_slides" ADD CONSTRAINT "headbanner_slides_mobile_image_media_id_media_id_fk" FOREIGN KEY ("mobile_image_media_id") REFERENCES "public"."media"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "career_banners" ADD CONSTRAINT "career_banners_image_source" CHECK (("career_banners"."image" IS NULL) <> ("career_banners"."image_media_id" IS NULL));--> statement-breakpoint
ALTER TABLE "career_banners" ADD CONSTRAINT "career_banners_mobile_image_source" CHECK (("career_banners"."mobile_image" IS NULL) <> ("career_banners"."mobile_image_media_id" IS NULL));--> statement-breakpoint
ALTER TABLE "headbanner_slides" ADD CONSTRAINT "headbanner_slides_image_source" CHECK (("headbanner_slides"."image" IS NULL) <> ("headbanner_slides"."image_media_id" IS NULL));--> statement-breakpoint
ALTER TABLE "headbanner_slides" ADD CONSTRAINT "headbanner_slides_mobile_image_source" CHECK ("headbanner_slides"."mobile_image" IS NULL OR "headbanner_slides"."mobile_image_media_id" IS NULL);--> statement-breakpoint
-- Một dòng cho mỗi trang có Headbanner, kèm <h1> ẩn đang viết trong code (#168). Seed ghi đè ở dev/staging.
INSERT INTO "headbanner_pages" ("page", "title") VALUES
	('home', 'Kết nối học tập — Đồng hành phát triển nghề nghiệp'),
	('khoa-hoc', 'Danh mục khoá học'),
	('blog', ''),
	('lien-he', 'Liên hệ Việt Tinh Nguyên'),
	('lop-hoc-thuc-te', 'Lớp học thực tế')
ON CONFLICT ("page") DO NOTHING;
