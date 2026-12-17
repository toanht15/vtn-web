-- #169 Cài đặt site: thông tin liên hệ trước đây viết cứng trong footer / trang Liên hệ / popup Gọi lại. Dòng
-- site_settings đã có (staging, production) nhận đúng giá trị đang hiện trên site; DEFAULT bỏ ngay sau đó.
ALTER TABLE "site_settings" ADD COLUMN "email" text NOT NULL DEFAULT 'hotro247@viettinhnguyen.com';--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "zalo_url" text NOT NULL DEFAULT 'https://zalo.me/0382602840';--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "head_office" text NOT NULL DEFAULT '243/4/25 Hoàng Diệu, Phường Khánh Hội, TP. Hồ Chí Minh';--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "office_address" text NOT NULL DEFAULT E'Block B - Tầng 16, Luxcity\n528 Huỳnh Tấn Phát\nPhường Tân Thuận, TP. Hồ Chí Minh';--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "partner_phone" text NOT NULL DEFAULT '0785.427.056';--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "partner_email" text NOT NULL DEFAULT 'doitac.ctv@viettinhnguyen.com';--> statement-breakpoint
ALTER TABLE "site_settings" ALTER COLUMN "email" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "site_settings" ALTER COLUMN "zalo_url" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "site_settings" ALTER COLUMN "head_office" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "site_settings" ALTER COLUMN "office_address" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "site_settings" ALTER COLUMN "partner_phone" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "site_settings" ALTER COLUMN "partner_email" DROP DEFAULT;--> statement-breakpoint
-- Hotline giờ chỉ là số (nhãn "Phòng Đào tạo" nằm ở chỗ hiện), để dựng được link tel:.
UPDATE "site_settings" SET "hotline" = '038.260.2840' WHERE "hotline" = '038.260.2840 (Phòng Đào tạo)';
