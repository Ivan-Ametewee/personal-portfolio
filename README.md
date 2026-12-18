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

See [`docs/`](docs/) for the architecture, API specification, database schema and implementation plan.
