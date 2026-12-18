-- CreateTable
CREATE TABLE "profiles" (
    "id" UUID NOT NULL,
    "full_name" VARCHAR(160) NOT NULL,
    "headline" VARCHAR(240) NOT NULL,
    "biography" TEXT,
    "email" VARCHAR(320),
    "location" VARCHAR(160),
    "github_url" TEXT,
    "linkedin_url" TEXT,
    "website_url" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "profiles_pkey" PRIMARY KEY ("id")
);
