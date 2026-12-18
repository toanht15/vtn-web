-- #198 Thông tin công ty: tên pháp nhân, mã số thuế, tên thương hiệu trước đây viết cứng trong footer. Dòng
-- site_settings đã có (staging, production) nhận đúng giá trị đang hiện trên site; DEFAULT bỏ ngay sau đó.
ALTER TABLE "site_settings" ADD COLUMN "legal_name" text NOT NULL DEFAULT 'Công ty TNHH Giáo dục Việt Tinh Nguyên';--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "tax_code" text NOT NULL DEFAULT '0318813550';--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "brand_name" text NOT NULL DEFAULT 'Việt Tinh Nguyên';--> statement-breakpoint
ALTER TABLE "site_settings" ALTER COLUMN "legal_name" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "site_settings" ALTER COLUMN "tax_code" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "site_settings" ALTER COLUMN "brand_name" DROP DEFAULT;
