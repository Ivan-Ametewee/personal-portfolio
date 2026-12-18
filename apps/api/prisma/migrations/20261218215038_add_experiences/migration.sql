-- CreateEnum
CREATE TYPE "employment_type" AS ENUM ('EMPLOYMENT', 'INTERNSHIP', 'NATIONAL_SERVICE', 'CONTRACT', 'OTHER');

-- CreateTable
CREATE TABLE "experiences" (
    "id" UUID NOT NULL,
    "profile_id" UUID NOT NULL,
    "organization" VARCHAR(180) NOT NULL,
    "position" VARCHAR(180) NOT NULL,
    "employment_type" "employment_type" NOT NULL,
    "location" VARCHAR(160),
    "description" TEXT,
    "responsibilities" JSONB NOT NULL DEFAULT '[]',
    "achievements" JSONB NOT NULL DEFAULT '[]',
    "technologies" JSONB NOT NULL DEFAULT '[]',
    "start_date" DATE NOT NULL,
    "end_date" DATE,
    "currently_working" BOOLEAN NOT NULL DEFAULT false,
    "display_order" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "experiences_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "experiences_profile_id_published_display_order_idx" ON "experiences"("profile_id", "published", "display_order");

-- CreateIndex
CREATE INDEX "experiences_start_date_idx" ON "experiences"("start_date");

-- AddForeignKey
ALTER TABLE "experiences" ADD CONSTRAINT "experiences_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Integrity checks not expressible in Prisma (database-schema.md §8)
ALTER TABLE "experiences"
  ADD CONSTRAINT "experiences_dates_ordered" CHECK ("end_date" IS NULL OR "end_date" >= "start_date"),
  ADD CONSTRAINT "experiences_current_has_no_end_date" CHECK (NOT "currently_working" OR "end_date" IS NULL);

-- Block Supabase Data API access (see enable_rls_profiles)
ALTER TABLE "experiences" ENABLE ROW LEVEL SECURITY;
