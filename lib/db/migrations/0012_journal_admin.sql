ALTER TABLE "class_journal_photos" ALTER COLUMN "src" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "class_journal_photos" ADD COLUMN "media_id" uuid;--> statement-breakpoint
ALTER TABLE "class_journal_photos" ADD CONSTRAINT "class_journal_photos_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "class_journal_photos" ADD CONSTRAINT "class_journal_photos_source" CHECK (("class_journal_photos"."src" IS NULL) <> ("class_journal_photos"."media_id" IS NULL));--> statement-breakpoint
ALTER TABLE "student_reviews" ADD CONSTRAINT "student_reviews_consent_given" CHECK ("student_reviews"."consent");