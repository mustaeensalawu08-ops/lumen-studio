CREATE TABLE "conversations" (
	"id" text PRIMARY KEY,
	"client_id" text NOT NULL,
	"title" text DEFAULT 'New chat' NOT NULL,
	"messages" jsonb DEFAULT '[]' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "conversations_client_updated_idx" ON "conversations" ("client_id","updated_at");