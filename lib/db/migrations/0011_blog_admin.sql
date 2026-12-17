CREATE TYPE "public"."blog_post_status" AS ENUM('dang_hien', 'go_xuong');--> statement-breakpoint
ALTER TABLE "blog_posts" ADD COLUMN "image_media_id" uuid;--> statement-breakpoint
ALTER TABLE "blog_posts" ADD COLUMN "image_alt" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "blog_posts" ADD COLUMN "status" "blog_post_status" DEFAULT 'dang_hien' NOT NULL;--> statement-breakpoint
ALTER TABLE "blog_posts" ADD CONSTRAINT "blog_posts_image_media_id_media_id_fk" FOREIGN KEY ("image_media_id") REFERENCES "public"."media"("id") ON DELETE restrict ON UPDATE no action;