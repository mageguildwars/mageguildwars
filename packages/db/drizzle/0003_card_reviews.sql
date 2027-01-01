ALTER TABLE "characters" ADD COLUMN "rejection_reason" text;--> statement-breakpoint
ALTER TABLE "characters" ADD COLUMN "reviewed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "characters" ADD COLUMN "reviewed_by" uuid;--> statement-breakpoint
ALTER TABLE "characters" ADD COLUMN "submitted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "characters" ADD CONSTRAINT "characters_reviewed_by_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "characters" ADD CONSTRAINT "characters_rejection_reason_required" CHECK ("characters"."status" <> 'rejected' or "characters"."rejection_reason" is not null);--> statement-breakpoint
ALTER TABLE "characters" ADD CONSTRAINT "characters_submitted_at_required" CHECK ("characters"."status" <> 'pending' or "characters"."submitted_at" is not null);