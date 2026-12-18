-- CreateEnum
CREATE TYPE "contact_message_status" AS ENUM ('UNREAD', 'READ', 'REPLIED', 'ARCHIVED', 'SPAM');

-- CreateTable
CREATE TABLE "contact_messages" (
    "id" UUID NOT NULL,
    "profile_id" UUID,
    "full_name" VARCHAR(160) NOT NULL,
    "email" VARCHAR(320) NOT NULL,
    "subject" VARCHAR(200) NOT NULL,
    "message" TEXT NOT NULL,
    "status" "contact_message_status" NOT NULL DEFAULT 'UNREAD',
    "source" VARCHAR(80),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "contact_messages_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "contact_messages_status_created_at_idx" ON "contact_messages"("status", "created_at");

-- CreateIndex
CREATE INDEX "contact_messages_created_at_idx" ON "contact_messages"("created_at");

-- AddForeignKey
ALTER TABLE "contact_messages" ADD CONSTRAINT "contact_messages_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Integrity checks not expressible in Prisma (database-schema.md §8)
ALTER TABLE "contact_messages"
  ADD CONSTRAINT "contact_messages_full_name_not_blank" CHECK (btrim("full_name") <> ''),
  ADD CONSTRAINT "contact_messages_subject_not_blank" CHECK (btrim("subject") <> ''),
  ADD CONSTRAINT "contact_messages_message_not_blank" CHECK (btrim("message") <> '');

-- Contact messages are private: block Supabase Data API access (see enable_rls_profiles)
ALTER TABLE "contact_messages" ENABLE ROW LEVEL SECURITY;
