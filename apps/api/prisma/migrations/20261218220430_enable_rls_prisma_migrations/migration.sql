-- Prisma's migration history table also lives in "public": hide it from the Supabase Data API.
-- Guarded because Prisma's shadow database replays migrations without this table.
DO $$
BEGIN
  IF to_regclass('public._prisma_migrations') IS NOT NULL THEN
    ALTER TABLE "_prisma_migrations" ENABLE ROW LEVEL SECURITY;
  END IF;
END $$;
