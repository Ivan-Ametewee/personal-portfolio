-- CreateEnum
CREATE TYPE "media_type" AS ENUM ('IMAGE', 'VIDEO', 'DOCUMENT', 'OTHER');

-- CreateEnum
CREATE TYPE "media_visibility" AS ENUM ('PUBLIC', 'PRIVATE');

-- CreateTable
CREATE TABLE "media_assets" (
    "id" UUID NOT NULL,
    "project_id" UUID,
    "bucket" VARCHAR(100) NOT NULL,
    "storage_path" TEXT NOT NULL,
    "file_name" VARCHAR(255) NOT NULL,
    "mime_type" VARCHAR(120) NOT NULL,
    "file_size" BIGINT NOT NULL,
    "alt_text" VARCHAR(300),
    "caption" VARCHAR(500),
    "media_type" "media_type" NOT NULL,
    "visibility" "media_visibility" NOT NULL DEFAULT 'PUBLIC',
    "display_order" INTEGER NOT NULL DEFAULT 0,
    "uploaded_by" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "media_assets_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "media_assets_project_id_display_order_idx" ON "media_assets"("project_id", "display_order");

-- CreateIndex
CREATE INDEX "media_assets_visibility_media_type_idx" ON "media_assets"("visibility", "media_type");

-- CreateIndex
CREATE UNIQUE INDEX "media_assets_bucket_storage_path_key" ON "media_assets"("bucket", "storage_path");

-- AddForeignKey
ALTER TABLE "media_assets" ADD CONSTRAINT "media_assets_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Integrity checks not expressible in Prisma (database-schema.md §8)
ALTER TABLE "media_assets"
  ADD CONSTRAINT "media_assets_file_size_positive" CHECK ("file_size" > 0);

-- Block Supabase Data API access (see enable_rls_profiles)
ALTER TABLE "media_assets" ENABLE ROW LEVEL SECURITY;
