# Personal Portfolio

A full-stack personal portfolio website for Ivan Seyram Ametewee: a professional engineering showcase presenting profile, education, experience, skills, project case studies and interactive project demonstrations.

Built as a responsive Progressive Web App in a pnpm monorepo:

- **Frontend:** React + TypeScript + Vite
- **Backend:** Node.js + Express + TypeScript (REST API at `/api/v1`)
- **Database:** Supabase PostgreSQL with Prisma
- **Auth and storage:** Supabase Auth and Supabase Storage

## Local API setup

Copy `apps/api/.env.example` to `apps/api/.env` and fill in values from the Supabase dashboard (**Connect → ORMs → Prisma** and **Project Settings → API Keys**). `.env` is git-ignored.

| Variable | Used by | Value |
|---|---|---|
| `DATABASE_URL` | API runtime (Prisma Client) | Transaction pooler URL, port 6543, `?pgbouncer=true` |
| `DIRECT_URL` | Prisma CLI migrations (`prisma.config.ts`) | Session/direct URL, port 5432 |
| `SUPABASE_URL` | API | Project base URL, e.g. `https://<ref>.supabase.co` |
| `SUPABASE_ANON_KEY` | API | Publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | API only, never the frontend | Secret key |
| `FRONTEND_URL` | API CORS | Allowed browser origin |
| `STORAGE_BUCKET` | API media | Storage bucket name (default `portfolio-media`) |
| `MEDIA_MAX_UPLOAD_BYTES` | API media | Upload size limit (default 5 MB) |
| `TRUST_PROXY`, `CONTACT_RATE_LIMIT_*` | API | Optional; see `.env.example` |

### Media storage

Run `pnpm --filter @portfolio/api storage:setup` once per Supabase project. It creates or updates the bucket. Rerunning it is safe.

- **Public read.** Objects are served from their public URL, so upload only content meant to be public.
- **No public write.** The bucket has no storage policies for the `anon` or `authenticated` roles, so only the backend (service-role key) can upload, replace or delete objects.
- **Limits enforced by Supabase** (and again by the API): JPEG, PNG and WebP images, plus PDF for approved documents such as the CV, up to `MEDIA_MAX_UPLOAD_BYTES`.

See [`docs/`](docs/) for the architecture, API specification, database schema and implementation plan.
