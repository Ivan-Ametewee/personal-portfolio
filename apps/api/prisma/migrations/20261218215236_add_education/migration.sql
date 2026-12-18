-- CreateTable
CREATE TABLE "education" (
    "id" UUID NOT NULL,
    "profile_id" UUID NOT NULL,
    "institution" VARCHAR(180) NOT NULL,
    "qualification" VARCHAR(180) NOT NULL,
    "specialization" VARCHAR(180),
    "description" TEXT,
    "start_date" DATE,
    "end_date" DATE,
    "grade" VARCHAR(120),
    "display_order" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "education_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "education_profile_id_published_display_order_idx" ON "education"("profile_id", "published", "display_order");

-- AddForeignKey
ALTER TABLE "education" ADD CONSTRAINT "education_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Integrity checks not expressible in Prisma (database-schema.md §8)
ALTER TABLE "education"
  ADD CONSTRAINT "education_dates_ordered" CHECK ("end_date" IS NULL OR "start_date" IS NULL OR "end_date" >= "start_date");

-- Block Supabase Data API access (see enable_rls_profiles)
ALTER TABLE "education" ENABLE ROW LEVEL SECURITY;
