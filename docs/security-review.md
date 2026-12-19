# Backend security review

**Date:** 2026-12-19 · **Scope:** `apps/api`, the web bundle and Git history · **Result:** no critical issue found

| Area | How it is handled | Verified by |
|---|---|---|
| Authentication | Bearer tokens are verified server-side by Supabase Auth (`auth.getUser`). Tokens are never logged or put in errors. | Unit tests; live probe: missing or invalid tokens get 401 on every `/admin` route |
| Authorization | One guard on the whole `/admin` router: verified token (401), then an active administrator record (403). | `require-admin` and per-module integration tests (public 401, non-admin 403) |
| CORS | Only `FRONTEND_URL`'s origin gets CORS headers. | Live probe: preflight from another origin gets no `Access-Control-Allow-Origin` |
| Rate limiting | `POST /contact-messages`: 5 per 15 minutes per IP, standard 429 error. Admin sign-in is rate-limited by Supabase Auth. | Integration test |
| Input validation | Zod schemas on every body, query and parameter, with strict objects. JSON bodies are capped at 100 KB. | Unit and integration tests; live probe: oversized body gets 413 |
| File uploads | Admin only. Size limit, type detected from magic bytes (JPEG, PNG, WebP, PDF), and a declared MIME type that disagrees with the content is rejected. | `file-validation` and media tests |
| Secrets | Server-only keys live in `apps/api/.env`, which is gitignored. The web app refuses a secret or service-role key as its anon key. | Scan: database URLs, the database password and the service-role key are absent from the production bundle and from all Git history; no `.env` file was ever committed |
| Error handling | Unknown errors return a generic 500 with a request ID. Database errors map to `DATABASE_ERROR`. No stack traces or internal messages are returned. | Error-handler tests; live probe of an unknown route |
| Logging | pino with `authorization`, `cookie` and `set-cookie` redacted. Request bodies, including contact messages, are not logged. | Code review |
| Database access | Prisma only, so queries are parameterized. The only raw query is the fixed `SELECT 1` health check. Public queries filter to published, non-archived records and map rows to explicit public DTOs. | Repository and mapper tests |
| HTTP headers and caching | Helmet defaults (HSTS, CSP, `nosniff`, frame options), `x-powered-by` disabled, `Cache-Control: no-store` on every `/admin` response, including 401s. | Live probe |
| API docs | Swagger UI is off in production unless `API_DOCS_ENABLED=true`. | Swagger test |
| Tests | API tests remove database and Supabase settings before running, so they cannot reach live data. | `test-isolation` test |

## Follow-ups

- **Deployment:** set `TRUST_PROXY` to the number of proxies in front of the API, so the contact rate limit sees real client IPs rather than the proxy's.
- **Dev-only advisories:** `pnpm audit` reports 4 moderate advisories in `glob` and `minimatch`, reached only through `vite-plugin-pwa` → `workbox-build` at build time. They do not ship to visitors. Upgrade when workbox-build moves to patched versions. `pnpm audit --prod` is clean.
