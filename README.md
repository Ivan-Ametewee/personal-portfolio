# Personal Portfolio

A full-stack personal portfolio website for Ivan Seyram Ametewee: a professional engineering showcase presenting profile, education, experience, skills, project case studies and interactive project demonstrations.

Built as a responsive Progressive Web App in a pnpm monorepo:

- **Frontend:** React + TypeScript + Vite
- **Backend:** Node.js + Express + TypeScript (REST API at `/api/v1`)
- **Database:** Supabase PostgreSQL with Prisma
- **Auth and storage:** Supabase Auth and Supabase Storage

## Local API setup

Copy `apps/api/.env.example` to `apps/api/.env` and fill in values from the Supabase dashboard (**Connect → ORMs → Prisma** and **Project Settings → API Keys**). `.env` is git-ignored.

| Variable                              | Used by                                    | Value                                                      |
| ------------------------------------- | ------------------------------------------ | ---------------------------------------------------------- |
| `DATABASE_URL`                        | API runtime (Prisma Client)                | Transaction pooler URL, port 6543, `?pgbouncer=true`       |
| `DIRECT_URL`                          | Prisma CLI migrations (`prisma.config.ts`) | Session/direct URL, port 5432                              |
| `SUPABASE_URL`                        | API                                        | Project base URL, e.g. `https://<ref>.supabase.co`         |
| `SUPABASE_ANON_KEY`                   | API                                        | Publishable key                                            |
| `SUPABASE_SERVICE_ROLE_KEY`           | API only, never the frontend               | Secret key                                                 |
| `FRONTEND_URL`                        | API CORS                                   | Allowed browser origin                                     |
| `STORAGE_BUCKET`                      | API media                                  | Storage bucket name (default `portfolio-media`)            |
| `MEDIA_MAX_UPLOAD_BYTES`              | API media                                  | Upload size limit (default 5 MB)                           |
| `API_DOCS_ENABLED`                    | API docs                                   | Optional; Swagger UI is on by default except in production |
| `TRUST_PROXY`, `CONTACT_RATE_LIMIT_*` | API                                        | Optional; see `.env.example`                               |

### API documentation

With the API running, interactive docs are served at `/api-docs` and the OpenAPI 3.1 JSON at `/api-docs.json`. To try admin endpoints, click **Authorize** and paste a Supabase access token; it is not saved in the browser. Request schemas are generated from the same Zod validators the API uses, and a test fails if the docs describe a route that does not exist.

### Media storage

Run `pnpm --filter @portfolio/api storage:setup` once per Supabase project. It creates or updates the bucket. Rerunning it is safe.

- **Public read.** Objects are served from their public URL, so upload only content meant to be public.
- **No public write.** The bucket has no storage policies for the `anon` or `authenticated` roles, so only the backend (service-role key) can upload, replace or delete objects.
- **Limits enforced by Supabase** (and again by the API): JPEG, PNG and WebP images, plus PDF for approved documents such as the CV, up to `MEDIA_MAX_UPLOAD_BYTES`.

See [`docs/`](docs/) for the architecture, API specification, database schema and implementation plan.

## Local web setup

```bash
pnpm --filter @portfolio/web dev   # http://localhost:5173
```

Copy `apps/web/.env.example` to `apps/web/.env`. `VITE_API_BASE_URL` points the app at the API (default `http://localhost:3000/api/v1`). Every `VITE_` value ends up in browser code, so only public settings belong there. All HTTP calls go through `apps/web/src/lib/api`; a test fails if code elsewhere calls `fetch` or hardcodes an API URL.

UI primitives come from [shadcn/ui](https://ui.shadcn.com) (configured in `apps/web/components.json`). Add a component from `apps/web` with `pnpm dlx shadcn@4.24.1 add <name>`; files land in `src/components/ui` and are committed like any other source. Class merging uses the `cn` package, as the current shadcn registry expects.

Server state uses TanStack Query (`apps/web/src/app/query-client.ts`): data stays fresh for 60 s and is dropped 5 minutes after it is last used; failed queries retry twice unless the API returned a 4xx; mutations never retry. After a successful write, invalidate the affected query keys.
