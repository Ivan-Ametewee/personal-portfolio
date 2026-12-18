-- Block Supabase Data API (anon/authenticated roles) access. The API connects
-- as a privileged role that bypasses RLS; authorization is enforced in Express.
ALTER TABLE "profiles" ENABLE ROW LEVEL SECURITY;
