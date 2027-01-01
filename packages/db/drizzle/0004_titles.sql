CREATE TABLE "character_titles" (
	"assigned_at" timestamp with time zone DEFAULT now() NOT NULL,
	"assigned_by" uuid NOT NULL,
	"character_id" uuid NOT NULL,
	"title_id" uuid NOT NULL,
	CONSTRAINT "character_titles_character_id_title_id_pk" PRIMARY KEY("character_id","title_id")
);
--> statement-breakpoint
CREATE TABLE "titles" (
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"description" text NOT NULL,
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "character_titles" ADD CONSTRAINT "character_titles_assigned_by_users_id_fk" FOREIGN KEY ("assigned_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "character_titles" ADD CONSTRAINT "character_titles_character_id_characters_id_fk" FOREIGN KEY ("character_id") REFERENCES "public"."characters"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "character_titles" ADD CONSTRAINT "character_titles_title_id_titles_id_fk" FOREIGN KEY ("title_id") REFERENCES "public"."titles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "character_titles_title_id_index" ON "character_titles" USING btree ("title_id");--> statement-breakpoint
CREATE UNIQUE INDEX "titles_name_lower_unique" ON "titles" USING btree (lower("name"));