-- CreateEnum
CREATE TYPE "project_status" AS ENUM ('CONCEPT', 'IN_PROGRESS', 'PROTOTYPE', 'COMPLETED', 'MAINTENANCE', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "project_type" AS ENUM ('PERSONAL', 'ACADEMIC', 'PROFESSIONAL', 'CLIENT', 'EXPERIMENTAL');

-- CreateEnum
CREATE TYPE "demo_type" AS ENUM ('INTERACTIVE', 'VIDEO', 'SCREENSHOTS', 'NONE');

-- CreateTable
CREATE TABLE "projects" (
    "id" UUID NOT NULL,
    "category_id" UUID,
    "title" VARCHAR(180) NOT NULL,
    "slug" VARCHAR(200) NOT NULL,
    "short_description" VARCHAR(400) NOT NULL,
    "overview" TEXT NOT NULL,
    "problem_statement" TEXT,
    "objectives" JSONB NOT NULL DEFAULT '[]',
    "solution" TEXT,
    "contribution" TEXT,
    "architecture" TEXT,
    "implementation_details" TEXT,
    "challenges" JSONB NOT NULL DEFAULT '[]',
    "lessons_learned" JSONB NOT NULL DEFAULT '[]',
    "status" "project_status" NOT NULL DEFAULT 'IN_PROGRESS',
    "project_type" "project_type" NOT NULL DEFAULT 'PERSONAL',
    "demo_type" "demo_type" NOT NULL DEFAULT 'NONE',
    "demo_path" VARCHAR(300),
    "repository_url" TEXT,
    "live_url" TEXT,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "display_order" INTEGER NOT NULL DEFAULT 0,
    "start_date" DATE,
    "end_date" DATE,
    "published_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "projects_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "projects_slug_key" ON "projects"("slug");

-- CreateIndex
CREATE INDEX "projects_published_featured_display_order_idx" ON "projects"("published", "featured", "display_order");

-- CreateIndex
CREATE INDEX "projects_category_id_published_idx" ON "projects"("category_id", "published");

-- CreateIndex
CREATE INDEX "projects_created_at_idx" ON "projects"("created_at");

-- AddForeignKey
ALTER TABLE "projects" ADD CONSTRAINT "projects_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "project_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Integrity checks not expressible in Prisma (database-schema.md §8)
ALTER TABLE "projects"
  ADD CONSTRAINT "projects_title_not_blank" CHECK (btrim("title") <> ''),
  ADD CONSTRAINT "projects_short_description_not_blank" CHECK (btrim("short_description") <> ''),
  ADD CONSTRAINT "projects_dates_ordered" CHECK ("end_date" IS NULL OR "start_date" IS NULL OR "end_date" >= "start_date"),
  ADD CONSTRAINT "projects_interactive_demo_has_path" CHECK ("demo_type" <> 'INTERACTIVE' OR "demo_path" IS NOT NULL);

-- Block Supabase Data API access (see enable_rls_profiles)
ALTER TABLE "projects" ENABLE ROW LEVEL SECURITY;
