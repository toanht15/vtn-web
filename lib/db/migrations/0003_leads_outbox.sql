CREATE TYPE "public"."lead_status" AS ENUM('moi', 'da_xu_ly');--> statement-breakpoint
CREATE TYPE "public"."outbox_status" AS ENUM('pending', 'done', 'dead');--> statement-breakpoint
CREATE TABLE "leads" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"phone" text NOT NULL,
	"birthday" date,
	"gender" text,
	"email" text,
	"course" text,
	"source" text NOT NULL,
	"status" "lead_status" DEFAULT 'moi' NOT NULL,
	"policy_version" text NOT NULL,
	"consent_shown_at" timestamp with time zone NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "leads_phone_format" CHECK ("leads"."phone" ~ '^[0-9]{9,11}$')
);
--> statement-breakpoint
CREATE TABLE "outbox" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"topic" text NOT NULL,
	"payload" jsonb NOT NULL,
	"dedupe_key" text NOT NULL,
	"status" "outbox_status" DEFAULT 'pending' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"run_at" timestamp with time zone DEFAULT now() NOT NULL,
	"locked_until" timestamp with time zone,
	"last_error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"done_at" timestamp with time zone,
	CONSTRAINT "outbox_dedupe_key_unique" UNIQUE("dedupe_key"),
	CONSTRAINT "outbox_attempts_non_negative" CHECK ("outbox"."attempts" >= 0)
);
--> statement-breakpoint
CREATE INDEX "leads_phone_received_at_idx" ON "leads" USING btree ("phone","received_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "leads_received_at_idx" ON "leads" USING btree ("received_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "outbox_pending_run_at_idx" ON "outbox" USING btree ("run_at") WHERE "outbox"."status" = 'pending';