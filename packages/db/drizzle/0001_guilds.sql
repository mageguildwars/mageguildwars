CREATE TABLE "guilds" (
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"crest" text NOT NULL,
	"description" text NOT NULL,
	"headquarters" text,
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "characters" ADD COLUMN "guild_id" uuid;--> statement-breakpoint
CREATE UNIQUE INDEX "guilds_name_lower_unique" ON "guilds" USING btree (lower("name"));--> statement-breakpoint
ALTER TABLE "characters" ADD CONSTRAINT "characters_guild_id_guilds_id_fk" FOREIGN KEY ("guild_id") REFERENCES "public"."guilds"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "characters_guild_id_index" ON "characters" USING btree ("guild_id");