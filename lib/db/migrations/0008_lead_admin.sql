-- #171 Admin Lead: trạng thái Lead theo O6 (text + CHECK sinh từ lib/lead-status.ts thay cho enum), ghi chú của Tư vấn viên.
-- Lead cũ ở "da_xu_ly" (bộ trạng thái tạm của #157) chuyển sang "da_lien_he".
ALTER TABLE "leads" ALTER COLUMN "status" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "leads" ALTER COLUMN "status" SET DATA TYPE text USING "status"::text;--> statement-breakpoint
ALTER TABLE "leads" ALTER COLUMN "status" SET DEFAULT 'moi';--> statement-breakpoint
UPDATE "leads" SET "status" = 'da_lien_he' WHERE "status" = 'da_xu_ly';--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "note" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "leads" ADD CONSTRAINT "leads_status_valid" CHECK ("leads"."status" IN ('moi', 'da_lien_he', 'da_dang_ky', 'khong_lien_lac_duoc', 'khong_quan_tam'));--> statement-breakpoint
DROP TYPE "public"."lead_status";
