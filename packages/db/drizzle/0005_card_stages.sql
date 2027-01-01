CREATE TYPE "public"."pd_transaction_type" AS ENUM('starting', 'grant', 'purchase', 'refund', 'correction');--> statement-breakpoint
ALTER TYPE "public"."character_status" ADD VALUE 'story_approved';--> statement-breakpoint
ALTER TYPE "public"."character_status" ADD VALUE 'final_pending';--> statement-breakpoint
CREATE TABLE "pd_transactions" (
	"actor_character_id" uuid NOT NULL,
	"actor_user_id" uuid NOT NULL,
	"amount" integer NOT NULL,
	"character_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type" "pd_transaction_type" NOT NULL
);
--> statement-breakpoint
ALTER TABLE "characters" DROP CONSTRAINT "characters_submitted_at_required";--> statement-breakpoint
ALTER TABLE "characters" ADD COLUMN "pd_available" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "characters" ADD COLUMN "pd_total" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "pd_transactions" ADD CONSTRAINT "pd_transactions_actor_character_id_characters_id_fk" FOREIGN KEY ("actor_character_id") REFERENCES "public"."characters"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pd_transactions" ADD CONSTRAINT "pd_transactions_actor_user_id_users_id_fk" FOREIGN KEY ("actor_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pd_transactions" ADD CONSTRAINT "pd_transactions_character_id_characters_id_fk" FOREIGN KEY ("character_id") REFERENCES "public"."characters"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "pd_transactions_character_id_index" ON "pd_transactions" USING btree ("character_id");--> statement-breakpoint
CREATE UNIQUE INDEX "pd_transactions_starting_unique" ON "pd_transactions" USING btree ("character_id") WHERE "pd_transactions"."type" = 'starting';--> statement-breakpoint
ALTER TABLE "characters" ADD CONSTRAINT "characters_pd_not_negative" CHECK ("characters"."pd_available" >= 0 and "characters"."pd_total" >= 0);--> statement-breakpoint
ALTER TABLE "characters" ADD CONSTRAINT "characters_submitted_at_required" CHECK ("characters"."status"::text not in ('pending', 'final_pending') or "characters"."submitted_at" is not null);