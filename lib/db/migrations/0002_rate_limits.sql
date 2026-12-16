CREATE TABLE "rate_limits" (
	"scope" text NOT NULL,
	"window_start" timestamp with time zone NOT NULL,
	"key" text NOT NULL,
	"hits" integer DEFAULT 1 NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	CONSTRAINT "rate_limits_scope_window_start_key_pk" PRIMARY KEY("scope","window_start","key")
);
--> statement-breakpoint
CREATE INDEX "rate_limits_expires_at_idx" ON "rate_limits" USING btree ("expires_at");