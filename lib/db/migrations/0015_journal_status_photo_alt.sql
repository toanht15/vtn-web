CREATE TYPE "public"."class_journal_status" AS ENUM('dang_hien', 'go_xuong');--> statement-breakpoint
ALTER TABLE "class_journal_entries" ADD COLUMN "status" "class_journal_status" DEFAULT 'dang_hien' NOT NULL;--> statement-breakpoint
ALTER TABLE "class_journal_photos" ADD COLUMN "alt" text DEFAULT '' NOT NULL;--> statement-breakpoint
-- Ảnh Thư viện đã Xuất bản trước #197 chưa có alt: điền đúng alt site đang hiện ("<tiêu đề> — ảnh N"), để CHECK dưới đây qua.
UPDATE "class_journal_photos" AS p SET "alt" = e."title" || ' — ảnh ' || (
  SELECT count(*) FROM "class_journal_photos" AS q
  WHERE q."entry_id" = p."entry_id" AND (q."position" < p."position" OR (q."position" = p."position" AND q."id" <= p."id"))
) FROM "class_journal_entries" AS e
WHERE e."id" = p."entry_id" AND p."media_id" IS NOT NULL AND btrim(p."alt") = '';--> statement-breakpoint
ALTER TABLE "class_journal_photos" ADD CONSTRAINT "class_journal_photos_media_alt" CHECK ("class_journal_photos"."media_id" IS NULL OR btrim("class_journal_photos"."alt") <> '');