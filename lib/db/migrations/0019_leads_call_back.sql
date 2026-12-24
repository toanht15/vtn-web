ALTER TABLE "leads" ADD COLUMN "call_back_at" timestamp with time zone;--> statement-breakpoint
CREATE INDEX "leads_call_back_at_idx" ON "leads" USING btree ("call_back_at") WHERE "leads"."call_back_at" IS NOT NULL;--> statement-breakpoint
ALTER TABLE "leads" ADD CONSTRAINT "leads_call_back_status" CHECK ("leads"."call_back_at" IS NULL OR "leads"."status" IN ('da_lien_he', 'khong_lien_lac_duoc'));