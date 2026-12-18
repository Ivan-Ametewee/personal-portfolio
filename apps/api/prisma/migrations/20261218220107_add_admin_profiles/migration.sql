-- CreateEnum
CREATE TYPE "admin_role" AS ENUM ('ADMIN');

-- CreateTable
CREATE TABLE "admin_profiles" (
    "id" UUID NOT NULL,
    "auth_user_id" UUID NOT NULL,
    "role" "admin_role" NOT NULL DEFAULT 'ADMIN',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "admin_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "admin_profiles_auth_user_id_key" ON "admin_profiles"("auth_user_id");

-- Admin authorization data: block Supabase Data API access (see enable_rls_profiles)
ALTER TABLE "admin_profiles" ENABLE ROW LEVEL SECURITY;
