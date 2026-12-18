# Personal Portfolio Website — Implementation Tasks

**Document:** `tasks.md`  
**Status:** Implementation plan  
**Version:** 1.0  
**Architecture:** React + TypeScript + Vite, Node.js + Express, Supabase PostgreSQL, Prisma  
**Application:** Responsive Progressive Web App  
**Repository:** pnpm monorepo

---

## 1. Purpose

This document breaks the personal portfolio website implementation into small, independently testable tasks.

The goal is to avoid building multiple features simultaneously without verifying that their dependencies work.

Every task should:

1. Have one clearly defined objective.
2. Modify a limited part of the codebase.
3. Produce a verifiable result.
4. Include an explicit completion criterion.
5. Avoid introducing unrelated changes.
6. Leave the project in a working state.

### 1.1 Development workflow

Use the following workflow for every task:

1. Read the task completely.
2. Inspect the existing code before modifying it.
3. Identify the files that need to change.
4. Implement only the requested functionality.
5. Run the specified checks.
6. Report the files changed and the test results.
7. Stop and wait for manual approval before starting the next task.

Do not automatically proceed to the next task.

### 1.2 Task completion rules

A task is complete only when:

- The implementation matches the stated objective.
- The acceptance criteria pass.
- No unrelated functionality has been changed.
- Existing tests still pass.
- New functionality has appropriate tests where required.
- No secrets or credentials have been committed.

If a task reveals a problem with an earlier architectural decision, stop and report the issue rather than silently changing the architecture.

---

## 2. Project conventions

### 2.1 Repository structure

Use the following target structure:

```text
personal-portfolio/
├── apps/
│   ├── web/
│   └── api/
├── packages/
│   ├── shared-types/
│   ├── validation/
│   └── config/
├── docs/
│   ├── architecture/
│   │   ├── system-architecture.md
│   │   ├── database-schema.md
│   │   ├── api-specification.md
│   │   ├── frontend-architecture.md
│   │   └── security-architecture.md
│   ├── projects/
│   └── planning/
│       └── tasks.md
├── .github/
│   └── workflows/
├── .env.example
├── .gitignore
├── package.json
├── pnpm-workspace.yaml
└── tsconfig.base.json
```

Some directories will be created only when their implementation phase begins.

### 2.2 Technology conventions

| Area | Technology |
|---|---|
| Package manager | pnpm |
| Frontend | React + TypeScript |
| Frontend tooling | Vite |
| Routing | React Router |
| Styling | Tailwind CSS |
| UI components | shadcn/ui |
| Server state | TanStack Query |
| Global UI state | Zustand |
| Forms | React Hook Form |
| Validation | Zod |
| Backend | Node.js + Express |
| Database | Supabase PostgreSQL |
| ORM | Prisma |
| Authentication | Supabase Auth |
| Storage | Supabase Storage |
| API documentation | Swagger / OpenAPI |
| Unit testing | Vitest |
| Component testing | React Testing Library |
| API testing | Supertest |
| End-to-end testing | Playwright |
| Version control | Git + GitHub |

Use compatible stable package versions at implementation time. Do not install arbitrary versions just to match an outdated example.

### 2.3 Naming conventions

- React components: PascalCase.
- Variables and functions: camelCase.
- Database models: PascalCase singular names.
- Database fields: camelCase in Prisma.
- API routes: lowercase kebab-case where multiple words are needed.
- Environment variables: UPPER_SNAKE_CASE.
- Test files: `*.test.ts` or `*.test.tsx`.
- Documentation: lowercase kebab-case Markdown filenames.

### 2.4 API conventions

- Base path: `/api/v1`.
- Response format: JSON.
- IDs: UUID.
- Authentication: Bearer token from Supabase Auth.
- Validation: Zod.
- Database access: Prisma.
- Public endpoints return published content only.
- Administrative endpoints require an active administrator.

### 2.5 State ownership

| State type | Owner |
|---|---|
| API data | TanStack Query |
| Form input | React Hook Form |
| URL filters and pagination | URL search parameters |
| Temporary navigation/UI state | Component state |
| Small shared UI preferences | Zustand |
| Demo simulation state | Demo-specific local state |
| Persistent portfolio content | Backend and PostgreSQL |
| Authentication session | Supabase Auth client |
| Offline application shell | Service worker |

Do not duplicate API data in Zustand unless there is a clearly documented reason.

---

# PHASE 1 — Repository and Development Environment

## Goal

Create a clean monorepo with a working frontend and backend development environment.

### Task 1.1 — Initialize the Git repository

**Objective:** Create the repository and establish the initial project baseline.

**Actions:**
- Initialize Git if it is not already initialized.
- Create the main project directory.
- Add a `.gitignore`.
- Add a basic `README.md`.
- Create the initial commit.

**Acceptance criteria:**
- [ ] Git repository initializes successfully.
- [ ] `.gitignore` excludes `node_modules`, build output, environment files, and local secrets.
- [ ] `README.md` contains the project name and a short description.
- [ ] Initial commit is created.

**Verification:**

```bash
git status
git log -1
```

### Task 1.2 — Initialize the pnpm workspace

**Objective:** Configure pnpm as the monorepo package manager.

**Actions:**
- Create the root `package.json`.
- Create `pnpm-workspace.yaml`.
- Configure workspace package discovery for `apps/*` and `packages/*`.
- Add basic root scripts.

**Acceptance criteria:**
- [ ] pnpm recognizes the repository as a workspace.
- [ ] Workspace configuration is valid.
- [ ] Running `pnpm install` succeeds.

**Verification:**

```bash
pnpm install
pnpm -r list --depth -1
```

### Task 1.3 — Create the shared TypeScript configuration

**Objective:** Establish common TypeScript compiler settings.

**Actions:**
- Create `tsconfig.base.json`.
- Enable strict type checking.
- Configure appropriate module resolution.
- Configure path aliases only where necessary.

**Acceptance criteria:**
- [ ] Shared TypeScript configuration exists.
- [ ] Strict mode is enabled.
- [ ] The configuration can be extended by frontend and backend packages.

### Task 1.4 — Create workspace directories

**Objective:** Establish the initial monorepo structure.

**Actions:**
- Create `apps/web`.
- Create `apps/api`.
- Create `packages/shared-types`.
- Create `packages/validation`.
- Create `packages/config`.

**Acceptance criteria:**
- [ ] All directories exist.
- [ ] Each workspace has a valid `package.json` when it becomes an installable package.
- [ ] pnpm recognizes the workspaces.

### Task 1.5 — Configure root development scripts

**Objective:** Provide consistent commands for development and quality checks.

Add scripts for:

```text
dev
build
typecheck
lint
test
format
```

**Acceptance criteria:**
- [ ] Scripts are defined at the root.
- [ ] Commands execute without malformed workspace references.
- [ ] Commands report missing scripts clearly until each workspace implements them.

---

# PHASE 2 — Backend Foundation

## Goal

Create a minimal, maintainable Express application before introducing database-dependent features.

### Task 2.1 — Initialize the API workspace

**Objective:** Create the Node.js and Express application.

**Actions:**
- Initialize `apps/api`.
- Install Express and TypeScript.
- Configure the TypeScript build process.
- Add development and production scripts.

**Acceptance criteria:**
- [ ] API workspace installs successfully.
- [ ] TypeScript compilation succeeds.
- [ ] Development server can start.

### Task 2.2 — Create the API entry point

**Objective:** Establish the application entry point.

Create:

```text
apps/api/src/
├── app.ts
└── server.ts
```

Responsibilities:

- `app.ts`: configure and export the Express application.
- `server.ts`: start the HTTP listener.

**Acceptance criteria:**
- [ ] The Express application is exported independently of the server listener.
- [ ] The server starts on a configurable port.
- [ ] Importing the app does not automatically start a server.

### Task 2.3 — Configure environment variables

**Objective:** Centralize environment configuration.

Create:

```text
apps/api/src/config/env.ts
```

Initial variables:

```text
NODE_ENV
PORT
DATABASE_URL
DIRECT_URL
SUPABASE_URL
SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
FRONTEND_URL
```

**Acceptance criteria:**
- [ ] Required environment variables are validated at startup.
- [ ] Missing required variables produce understandable errors.
- [ ] Secrets are not logged.
- [ ] `.env.example` contains placeholder values only.

Do not expose `SUPABASE_SERVICE_ROLE_KEY` through frontend environment variables.

### Task 2.4 — Configure Express middleware

**Objective:** Establish common HTTP middleware.

Add:
- JSON body parsing.
- CORS.
- Helmet.
- Request ID handling.
- Request logging.
- Appropriate request-size limits.

**Acceptance criteria:**
- [ ] Valid JSON requests are parsed.
- [ ] Requests from the configured frontend origin are accepted.
- [ ] Unapproved origins are rejected according to the CORS policy.
- [ ] Security headers are present.
- [ ] Requests can be correlated through a request ID.

### Task 2.5 — Create the API response utilities

**Objective:** Standardize successful responses.

Create:

```text
apps/api/src/common/responses/api-response.ts
```

Implement reusable success response helpers.

**Acceptance criteria:**
- [ ] Success responses use `{ success: true, data: ... }`.
- [ ] The helper supports single resources.
- [ ] The helper supports collection responses.
- [ ] TypeScript types prevent inconsistent response structures.

### Task 2.6 — Create application error classes

**Objective:** Standardize expected application errors.

Create:

```text
apps/api/src/common/errors/
├── app-error.ts
└── error-codes.ts
```

**Acceptance criteria:**
- [ ] Application errors support HTTP status codes.
- [ ] Errors support stable application error codes.
- [ ] Validation and authorization errors can be represented.
- [ ] Unexpected errors are not exposed as raw internal exceptions.

### Task 2.7 — Create the global error handler

**Objective:** Handle errors consistently.

Create:

```text
apps/api/src/common/middleware/error-handler.ts
```

**Acceptance criteria:**
- [ ] Application errors produce the standard error response.
- [ ] Unexpected errors produce `500 Internal Server Error`.
- [ ] Stack traces are not returned in production.
- [ ] Request IDs are included where available.

### Task 2.8 — Create the not-found middleware

**Objective:** Handle unknown routes.

**Acceptance criteria:**
- [ ] Unknown routes return `404`.
- [ ] The response uses the standard error format.
- [ ] The response does not expose internal route configuration.

### Task 2.9 — Add API version routing

**Objective:** Mount versioned API routes.

Configure:

```text
/api/v1
```

**Acceptance criteria:**
- [ ] API routes are mounted under `/api/v1`.
- [ ] The version prefix is defined centrally.
- [ ] The application does not duplicate the prefix across individual modules.

### Task 2.10 — Implement the liveness endpoint

**Objective:** Confirm that the API process is running.

Endpoint:

```http
GET /api/v1/health
```

**Acceptance criteria:**
- [ ] Returns HTTP 200.
- [ ] Returns the standard success response.
- [ ] Does not require a database connection.
- [ ] Identifies the service as `personal-portfolio-api`.

### Task 2.11 — Test the backend foundation

**Objective:** Verify the initial HTTP application.

Tests:
- Server startup.
- Health endpoint.
- Unknown route.
- Error handler.
- CORS behavior.

**Acceptance criteria:**
- [ ] Tests pass.
- [ ] TypeScript compilation passes.
- [ ] No test requires a production Supabase account.

---

# PHASE 3 — Database and Supabase Integration

## Goal

Connect the backend to Supabase PostgreSQL and implement the database schema.

### Task 3.1 — Create the Supabase project

**Objective:** Provision the development database.

**Actions:**
- Create a Supabase project.
- Record the project URL.
- Configure database connection credentials.
- Identify the connection strings required by Prisma.

**Acceptance criteria:**
- [ ] Supabase project is available.
- [ ] Database connection information is available locally.
- [ ] Credentials are not committed to Git.

### Task 3.2 — Configure Prisma

**Objective:** Install and initialize Prisma in the API workspace.

**Actions:**
- Install Prisma CLI and Prisma Client.
- Initialize the Prisma schema.
- Configure PostgreSQL as the database provider.

**Acceptance criteria:**
- [ ] Prisma initializes successfully.
- [ ] Prisma recognizes the schema.
- [ ] Prisma Client can be generated.

### Task 3.3 — Configure database environment variables

**Objective:** Connect Prisma to the Supabase database.

**Actions:**
- Configure the pooled connection URL where appropriate.
- Configure the direct connection URL for migrations where required by the selected Supabase and Prisma setup.
- Keep environment-specific connection settings out of source code.

**Acceptance criteria:**
- [ ] Prisma can connect to the development database.
- [ ] Connection variables are documented.
- [ ] No database credential appears in Git history.

### Task 3.4 — Create the Prisma client singleton

**Objective:** Centralize database access.

Create:

```text
apps/api/src/integrations/prisma/prisma.client.ts
```

**Acceptance criteria:**
- [ ] The application uses a shared Prisma Client instance.
- [ ] Development does not create unnecessary duplicate connections during reloads.
- [ ] Database client access is isolated from controllers.

### Task 3.5 — Implement the Profile model

**Objective:** Store the public professional profile.

Fields should follow `database-schema.md`.

**Acceptance criteria:**
- [ ] Prisma model is defined.
- [ ] Required fields and optional fields are correctly represented.
- [ ] UUID primary key is configured.
- [ ] Migration succeeds.

### Task 3.6 — Implement project categories

**Objective:** Create reusable project categories.

**Acceptance criteria:**
- [ ] `ProjectCategory` model exists.
- [ ] Slug uniqueness is enforced.
- [ ] Projects can reference a category.
- [ ] Migration succeeds.

### Task 3.7 — Implement the Project model

**Objective:** Create the primary project entity.

Include the agreed fields for:
- Title.
- Slug.
- Description.
- Overview.
- Problem statement.
- Solution.
- Contribution.
- Status.
- Project type.
- Publication state.
- Featured state.
- Start and end dates.
- Repository and live URLs.

**Acceptance criteria:**
- [ ] Prisma model matches the database specification.
- [ ] Slug uniqueness is enforced.
- [ ] Project status uses the agreed enum.
- [ ] Project type uses the agreed enum.
- [ ] Category relationship is valid.

### Task 3.8 — Implement ProjectFeature

**Objective:** Store ordered project features.

**Acceptance criteria:**
- [ ] A project can have multiple features.
- [ ] Features have a display order.
- [ ] Deleting a project handles its dependent features according to the schema's deletion policy.

### Task 3.9 — Implement Technology models

**Objective:** Create reusable technology records.

Implement:
- `Technology`
- `ProjectTechnology`

**Acceptance criteria:**
- [ ] Technology names and slugs are unique.
- [ ] Projects can reference multiple technologies.
- [ ] A technology can be associated with multiple projects.
- [ ] Duplicate project-technology relationships are prevented.

### Task 3.10 — Implement Experience

**Objective:** Store professional and internship records.

**Acceptance criteria:**
- [ ] Experience model matches the database specification.
- [ ] Employment type is represented consistently.
- [ ] Start and end dates are supported.
- [ ] Current employment can be represented without an end date.

### Task 3.11 — Implement Education

**Objective:** Store academic records.

**Acceptance criteria:**
- [ ] Education model exists.
- [ ] Institution and qualification fields are available.
- [ ] Date-only values are represented correctly.
- [ ] Optional academic details are nullable where appropriate.

### Task 3.12 — Implement SkillCategory and Skill

**Objective:** Store grouped technical skills.

**Acceptance criteria:**
- [ ] Skill categories can contain multiple skills.
- [ ] Skills have a category relationship.
- [ ] Display ordering is supported.
- [ ] Proficiency labels use agreed values.

### Task 3.13 — Implement ContactMessage

**Objective:** Persist visitor enquiries.

**Acceptance criteria:**
- [ ] Contact messages have UUID IDs.
- [ ] Name, email, subject, and message are represented.
- [ ] Message status is supported.
- [ ] Creation timestamps are stored.
- [ ] Indexes support common administrative queries.

### Task 3.14 — Implement MediaAsset

**Objective:** Store metadata for uploaded media.

**Acceptance criteria:**
- [ ] Media records store bucket and object path.
- [ ] Alt text and captions are supported.
- [ ] Optional project relationships work.
- [ ] Storage URLs can be derived or resolved without making generated URLs the only stored reference.

### Task 3.15 — Implement AdminProfile

**Objective:** Map Supabase Auth users to application administrators.

**Acceptance criteria:**
- [ ] Admin profile references the Supabase Auth user ID.
- [ ] Administrator role is represented.
- [ ] Active/inactive state is supported.
- [ ] Unique identity mapping is enforced.

### Task 3.16 — Create and apply the initial migration

**Objective:** Apply the complete initial schema.

**Acceptance criteria:**
- [ ] Prisma migration is generated.
- [ ] Migration applies successfully.
- [ ] Database tables and relationships match the schema.
- [ ] Prisma Client generation succeeds.
- [ ] Migration files are committed.

### Task 3.17 — Create database seed data

**Objective:** Populate the development database with synthetic content.

Include:
- One profile.
- A small set of project categories.
- Sample projects.
- Technologies.
- Experience records.
- Education records.
- Skill categories and skills.

**Acceptance criteria:**
- [ ] Seed command runs successfully.
- [ ] Re-running the seed does not create uncontrolled duplicates.
- [ ] No private customer, member, employer, or production data is inserted.
- [ ] Seed records are clearly identifiable as development content.

---

# PHASE 4 — Backend Shared Utilities

## Goal

Build reusable backend utilities before implementing individual business modules.

### Task 4.1 — Create request validation middleware

**Objective:** Integrate Zod with Express request handling.

**Acceptance criteria:**
- [ ] Middleware accepts a Zod schema.
- [ ] Invalid input returns `400`.
- [ ] Error response identifies invalid fields.
- [ ] Validated values are safely available to the controller.

### Task 4.2 — Create UUID validation

**Objective:** Validate resource IDs.

**Acceptance criteria:**
- [ ] Valid UUIDs pass.
- [ ] Invalid UUIDs fail.
- [ ] Invalid IDs produce a consistent client error.

### Task 4.3 — Create slug validation

**Objective:** Validate resource slugs.

**Acceptance criteria:**
- [ ] Lowercase alphanumeric and hyphenated slugs pass.
- [ ] Empty or malformed slugs fail.
- [ ] Slug length is bounded.

### Task 4.4 — Implement pagination utilities

**Objective:** Standardize collection pagination.

**Acceptance criteria:**
- [ ] Default page size is 20.
- [ ] Maximum page size is 100.
- [ ] Invalid limits are rejected.
- [ ] Cursor values are validated.
- [ ] The utility returns a consistent pagination structure.

### Task 4.5 — Implement API response mapping conventions

**Objective:** Prevent Prisma model details from leaking directly into API responses.

**Acceptance criteria:**
- [ ] A resource can be mapped into a public response DTO.
- [ ] Internal-only fields can be omitted.
- [ ] Date values are serialized consistently.
- [ ] Controllers do not return unrestricted Prisma objects.

### Task 4.6 — Add shared validation schemas

**Objective:** Create reusable validation schemas in `packages/validation`.

Start with:
- UUID.
- Slug.
- Pagination.
- Email.
- URL.
- Date-only value.

**Acceptance criteria:**
- [ ] Schemas can be imported by the API workspace.
- [ ] Shared package builds successfully.
- [ ] Backend validation remains authoritative.

---

# PHASE 5 — Public REST API

## Goal

Implement the read-only public API and contact submission endpoint.

Implement each resource as a separate module. Do not build all controllers in one file.

### Task 5.1 — Implement profile repository

**Objective:** Retrieve the profile record from PostgreSQL.

**Acceptance criteria:**
- [ ] Repository uses Prisma.
- [ ] Missing profile returns a predictable result.
- [ ] Database errors are handled at the service boundary.

### Task 5.2 — Implement profile service

**Objective:** Apply public profile retrieval rules.

**Acceptance criteria:**
- [ ] Service retrieves the profile.
- [ ] Only public fields are exposed.
- [ ] Administrator metadata is excluded.

### Task 5.3 — Implement `GET /profile`

**Objective:** Expose the public profile.

**Acceptance criteria:**
- [ ] Endpoint returns `200` when a profile exists.
- [ ] Endpoint returns `404` when no profile exists.
- [ ] Response follows the API response format.
- [ ] Integration test passes.

### Task 5.4 — Implement project repository

**Objective:** Create database operations for project retrieval.

Required operations:
- Find published projects.
- Find published project by slug.
- Retrieve featured published projects.
- Apply supported filters.
- Apply pagination.

**Acceptance criteria:**
- [ ] Repository queries only the requested records.
- [ ] Public queries exclude unpublished and archived projects.
- [ ] Related categories and technologies can be retrieved.
- [ ] Ordering is deterministic.

### Task 5.5 — Implement project summary mapper

**Objective:** Convert project records into catalogue response objects.

**Acceptance criteria:**
- [ ] Summary includes title, slug, description, category, status, and technologies.
- [ ] Cover image is included when available.
- [ ] Administrative fields are excluded.
- [ ] Mapper has unit tests.

### Task 5.6 — Implement `GET /projects`

**Objective:** Expose the published project catalogue.

**Acceptance criteria:**
- [ ] Endpoint returns published projects.
- [ ] Filtering works for supported query parameters.
- [ ] Pagination works.
- [ ] Invalid filters return `400`.
- [ ] Integration tests pass.

### Task 5.7 — Implement `GET /projects/featured`

**Objective:** Retrieve featured projects.

**Acceptance criteria:**
- [ ] Only published featured projects are returned.
- [ ] Results use the project summary representation.
- [ ] Empty results return a valid empty collection.

### Task 5.8 — Implement project detail mapper

**Objective:** Build the detailed project response.

Include:
- Overview.
- Problem statement.
- Solution.
- Contribution.
- Features.
- Technologies.
- Media.
- Demo metadata.
- Repository and live links.

**Acceptance criteria:**
- [ ] All intended public fields are mapped.
- [ ] Missing optional values are handled consistently.
- [ ] Private fields are excluded.

### Task 5.9 — Implement `GET /projects/:slug`

**Objective:** Retrieve one published project.

**Acceptance criteria:**
- [ ] Valid published slug returns `200`.
- [ ] Unknown slug returns `404`.
- [ ] Unpublished project returns `404` to public visitors.
- [ ] Project detail tests pass.

### Task 5.10 — Implement project categories endpoint

**Objective:** Expose categories used by public projects.

Endpoint:

```http
GET /api/v1/project-categories
```

**Acceptance criteria:**
- [ ] Categories are retrieved from PostgreSQL.
- [ ] Only categories relevant to public content are returned.
- [ ] Results have a stable ordering.

### Task 5.11 — Implement technologies endpoint

**Objective:** Expose the public technology catalogue.

Endpoint:

```http
GET /api/v1/technologies
```

**Acceptance criteria:**
- [ ] Technologies are retrieved from PostgreSQL.
- [ ] Duplicate technologies are not returned.
- [ ] Optional project filtering works when implemented.

### Task 5.12 — Implement experience repository and service

**Objective:** Retrieve public professional experience records.

**Acceptance criteria:**
- [ ] Results are ordered by date.
- [ ] Current positions are supported.
- [ ] Only approved public records are exposed.

### Task 5.13 — Implement `GET /experience`

**Objective:** Expose professional experience.

**Acceptance criteria:**
- [ ] Returns valid experience records.
- [ ] Date fields are serialized consistently.
- [ ] Empty results are handled correctly.

### Task 5.14 — Implement education repository and service

**Objective:** Retrieve public education records.

**Acceptance criteria:**
- [ ] Records are ordered consistently.
- [ ] Date-only values remain date-only.
- [ ] Internal fields are excluded.

### Task 5.15 — Implement `GET /education`

**Objective:** Expose education records.

**Acceptance criteria:**
- [ ] Returns valid education records.
- [ ] Empty results are handled correctly.
- [ ] Integration tests pass.

### Task 5.16 — Implement skills endpoints

Endpoints:

```http
GET /api/v1/skills
GET /api/v1/skill-categories
```

**Acceptance criteria:**
- [ ] Categories and skills are retrieved from PostgreSQL.
- [ ] Skills are grouped correctly.
- [ ] Display ordering is respected.
- [ ] Public response excludes administrative fields.

### Task 5.17 — Implement contact message validation

**Objective:** Validate public contact submissions.

**Acceptance criteria:**
- [ ] Name is required.
- [ ] Email must be valid.
- [ ] Subject is required.
- [ ] Message is required.
- [ ] String lengths are bounded.
- [ ] Whitespace-only values are rejected.

### Task 5.18 — Implement contact message service

**Objective:** Persist valid visitor messages.

**Acceptance criteria:**
- [ ] Valid messages are stored.
- [ ] Initial status is `UNREAD`.
- [ ] Creation timestamp is stored.
- [ ] Service does not expose database internals.

### Task 5.19 — Implement `POST /contact-messages`

**Objective:** Expose the public contact endpoint.

**Acceptance criteria:**
- [ ] Valid submission returns `201`.
- [ ] Invalid submission returns `400`.
- [ ] Stored message can be retrieved by an administrator.
- [ ] Response does not expose unnecessary message metadata.

### Task 5.20 — Add public endpoint rate limiting

**Objective:** Reduce abuse of public submission endpoints.

**Acceptance criteria:**
- [ ] Contact submissions have a configurable rate limit.
- [ ] Excessive requests return `429`.
- [ ] Rate-limit errors use the standard error format.
- [ ] Normal submissions remain functional.

### Task 5.21 — Implement readiness endpoint

**Objective:** Check required backend dependencies.

Endpoint:

```http
GET /api/v1/health/ready
```

**Acceptance criteria:**
- [ ] Database availability is checked.
- [ ] Healthy response returns `200`.
- [ ] Database failure returns `503`.
- [ ] Credentials and connection strings are not exposed.

---

# PHASE 6 — Authentication and Administrator API

## Goal

Secure the administration layer and provide content management endpoints.

### Task 6.1 — Configure Supabase Auth client

**Objective:** Establish backend integration with Supabase Auth.

**Acceptance criteria:**
- [ ] Backend Supabase client initializes from validated environment variables.
- [ ] Service-role credentials remain backend-only.
- [ ] Authentication verification can be called independently.

### Task 6.2 — Implement token verification service

**Objective:** Verify Supabase access tokens.

**Acceptance criteria:**
- [ ] Valid tokens resolve to authenticated identities.
- [ ] Invalid tokens are rejected.
- [ ] Expired tokens are rejected.
- [ ] Tokens are not logged.

### Task 6.3 — Implement authentication middleware

**Objective:** Protect routes that require authentication.

**Acceptance criteria:**
- [ ] Bearer token is extracted correctly.
- [ ] Missing token returns `401`.
- [ ] Invalid token returns `401`.
- [ ] Valid identity is attached to request context.

### Task 6.4 — Implement administrator lookup

**Objective:** Resolve authenticated identities to application administrators.

**Acceptance criteria:**
- [ ] Supabase Auth user ID is used for lookup.
- [ ] Missing administrator record is rejected.
- [ ] Inactive administrator is rejected.
- [ ] Active administrator is attached to request context.

### Task 6.5 — Implement administrator authorization middleware

**Objective:** Restrict administrative routes.

**Acceptance criteria:**
- [ ] Public users cannot access protected routes.
- [ ] Authenticated non-admin users receive `403`.
- [ ] Active administrators can proceed.
- [ ] Authorization is enforced on the backend.

### Task 6.6 — Implement `GET /admin/me`

**Objective:** Return the current administrator identity.

**Acceptance criteria:**
- [ ] Requires authentication and administrator authorization.
- [ ] Returns administrator profile information.
- [ ] Does not return access tokens or credentials.

### Task 6.7 — Configure frontend Supabase authentication

**Objective:** Allow the administrator to sign in.

**Acceptance criteria:**
- [ ] Frontend Supabase client is configured.
- [ ] Public environment variables are used appropriately.
- [ ] No service-role key exists in the frontend bundle.
- [ ] Session state can be retrieved.

### Task 6.8 — Implement admin login screen

**Objective:** Provide a functional administrator login page.

**Acceptance criteria:**
- [ ] Administrator can enter credentials.
- [ ] Login errors are displayed clearly.
- [ ] Successful login establishes a Supabase session.
- [ ] Passwords are not stored in application state longer than necessary.

### Task 6.9 — Implement protected frontend routes

**Objective:** Restrict access to admin pages.

**Acceptance criteria:**
- [ ] Unauthenticated visitors are redirected to login.
- [ ] Authenticated administrators can access admin routes.
- [ ] A frontend route guard is not treated as a replacement for backend authorization.

### Task 6.10 — Implement project creation service

**Objective:** Create projects through the administrative API.

**Acceptance criteria:**
- [ ] Required fields are validated.
- [ ] Category exists.
- [ ] Technology IDs are validated.
- [ ] Duplicate slugs return a conflict.
- [ ] Related records are created transactionally where necessary.

### Task 6.11 — Implement `POST /admin/projects`

**Objective:** Expose project creation.

**Acceptance criteria:**
- [ ] Active administrator can create a project.
- [ ] Non-admin cannot create a project.
- [ ] Valid creation returns `201`.
- [ ] Duplicate slug returns `409`.

### Task 6.12 — Implement administrative project listing

Endpoint:

```http
GET /api/v1/admin/projects
```

**Acceptance criteria:**
- [ ] Administrators can retrieve published and unpublished projects.
- [ ] Filtering and pagination work.
- [ ] Public visitors cannot access the endpoint.

### Task 6.13 — Implement project retrieval by ID

Endpoint:

```http
GET /api/v1/admin/projects/:id
```

**Acceptance criteria:**
- [ ] Valid administrator can retrieve a project by UUID.
- [ ] Invalid UUID returns `400`.
- [ ] Unknown project returns `404`.

### Task 6.14 — Implement project update service

**Objective:** Partially update existing projects.

**Acceptance criteria:**
- [ ] Only supplied fields are modified.
- [ ] Slug conflicts are handled.
- [ ] Relationship changes are transactional.
- [ ] Invalid updates are rejected.

### Task 6.15 — Implement `PATCH /admin/projects/:id`

**Acceptance criteria:**
- [ ] Administrator can update a project.
- [ ] Invalid updates return the standard error response.
- [ ] Updated project is returned using the correct response mapper.

### Task 6.16 — Implement project deletion

Endpoint:

```http
DELETE /api/v1/admin/projects/:id
```

**Acceptance criteria:**
- [ ] Administrator can delete an eligible project.
- [ ] Related records follow the database deletion policy.
- [ ] Unknown project returns `404`.
- [ ] Successful deletion returns `204`.

### Task 6.17 — Implement project publishing

Endpoint:

```http
POST /api/v1/admin/projects/:id/publish
```

**Acceptance criteria:**
- [ ] Required public fields are checked.
- [ ] Only an administrator can publish.
- [ ] Published state is persisted.
- [ ] Project becomes visible through public endpoints.

### Task 6.18 — Implement project unpublishing

Endpoint:

```http
POST /api/v1/admin/projects/:id/unpublish
```

**Acceptance criteria:**
- [ ] Project becomes unpublished.
- [ ] Public project endpoints no longer return it.
- [ ] Administrative endpoints can still retrieve it.

### Task 6.19 — Implement project archiving

Endpoint:

```http
POST /api/v1/admin/projects/:id/archive
```

**Acceptance criteria:**
- [ ] Project status changes to `ARCHIVED`.
- [ ] Archived projects are excluded from public listings.
- [ ] The project remains available to administrators.

### Task 6.20 — Implement experience CRUD

Endpoints:

```http
GET    /api/v1/admin/experience
POST   /api/v1/admin/experience
PATCH  /api/v1/admin/experience/:id
DELETE /api/v1/admin/experience/:id
```

**Acceptance criteria:**
- [ ] Each operation requires an administrator.
- [ ] Date validation is applied.
- [ ] Current positions are supported.
- [ ] CRUD integration tests pass.

### Task 6.21 — Implement education CRUD

Endpoints:

```http
GET    /api/v1/admin/education
POST   /api/v1/admin/education
PATCH  /api/v1/admin/education/:id
DELETE /api/v1/admin/education/:id
```

**Acceptance criteria:**
- [ ] Each operation requires an administrator.
- [ ] Date-only fields are handled correctly.
- [ ] CRUD integration tests pass.

### Task 6.22 — Implement skills CRUD

Endpoints:

```http
GET    /api/v1/admin/skills
POST   /api/v1/admin/skills
PATCH  /api/v1/admin/skills/:id
DELETE /api/v1/admin/skills/:id
```

**Acceptance criteria:**
- [ ] Administrators can manage skills.
- [ ] Category relationships are validated.
- [ ] Display order is supported.
- [ ] CRUD tests pass.

### Task 6.23 — Implement technology CRUD

Endpoints:

```http
GET    /api/v1/admin/technologies
POST   /api/v1/admin/technologies
PATCH  /api/v1/admin/technologies/:id
DELETE /api/v1/admin/technologies/:id
```

**Acceptance criteria:**
- [ ] Duplicate names and slugs are rejected.
- [ ] Relationships are handled safely.
- [ ] CRUD tests pass.

### Task 6.24 — Implement contact message administration

Endpoints:

```http
GET    /api/v1/admin/contact-messages
GET    /api/v1/admin/contact-messages/:id
PATCH  /api/v1/admin/contact-messages/:id
DELETE /api/v1/admin/contact-messages/:id
```

**Acceptance criteria:**
- [ ] Administrator can list messages.
- [ ] Status filtering works.
- [ ] Administrator can retrieve one message.
- [ ] Message status can be updated.
- [ ] Message deletion works.
- [ ] Non-admin requests are rejected.

### Task 6.25 — Implement dashboard summary

Endpoint:

```http
GET /api/v1/admin/dashboard
```

**Acceptance criteria:**
- [ ] Project counts come from PostgreSQL.
- [ ] Unread message count comes from PostgreSQL.
- [ ] Experience and education counts are accurate.
- [ ] Endpoint is protected.

---

# PHASE 7 — Media Storage

## Goal

Allow administrators to upload and manage project images and approved documents.

### Task 7.1 — Create the Supabase Storage bucket

**Objective:** Create the portfolio media bucket.

**Acceptance criteria:**
- [ ] Bucket exists.
- [ ] Public/private access policy is documented.
- [ ] Allowed file types and size limits are configured.
- [ ] No unnecessary public write access exists.

### Task 7.2 — Implement storage client

**Objective:** Centralize Supabase Storage operations.

**Acceptance criteria:**
- [ ] Backend can upload an object.
- [ ] Backend can delete an object.
- [ ] Backend can resolve a public URL or signed URL as appropriate.
- [ ] Errors are translated into application errors.

### Task 7.3 — Implement file validation

**Objective:** Validate media uploads.

**Acceptance criteria:**
- [ ] Supported file types are enforced.
- [ ] Actual file content is checked where feasible.
- [ ] Maximum upload size is enforced.
- [ ] Unsupported uploads are rejected.

### Task 7.4 — Implement media upload service

**Objective:** Upload a file and persist its metadata.

**Acceptance criteria:**
- [ ] File is stored in Supabase Storage.
- [ ] Object path is persisted in `MediaAsset`.
- [ ] Metadata is returned.
- [ ] Partial failure is handled without leaving inconsistent records.

### Task 7.5 — Implement `POST /admin/media`

**Acceptance criteria:**
- [ ] Requires administrator access.
- [ ] Accepts valid multipart uploads.
- [ ] Returns media metadata.
- [ ] Rejects invalid files.

### Task 7.6 — Implement media listing

Endpoint:

```http
GET /api/v1/admin/media
```

**Acceptance criteria:**
- [ ] Administrator can list media assets.
- [ ] Pagination is supported.
- [ ] Media metadata is returned without exposing storage credentials.

### Task 7.7 — Implement media deletion

Endpoint:

```http
DELETE /api/v1/admin/media/:id
```

**Acceptance criteria:**
- [ ] Administrator can delete an eligible asset.
- [ ] Referenced assets are handled safely.
- [ ] Storage and database states remain consistent.

---

# PHASE 8 — OpenAPI and Backend Verification

## Goal

Make the API discoverable, testable, and stable before frontend integration.

### Task 8.1 — Install Swagger dependencies

**Objective:** Add OpenAPI documentation support.

**Acceptance criteria:**
- [ ] Swagger dependencies install.
- [ ] API workspace builds successfully.
- [ ] Swagger setup does not affect normal API startup.

### Task 8.2 — Create the OpenAPI configuration

**Objective:** Define API metadata.

Include:
- API title.
- Description.
- Version.
- Server URLs.
- Bearer authentication scheme.
- Standard error schema.

**Acceptance criteria:**
- [ ] OpenAPI document is valid.
- [ ] API version is correct.
- [ ] Authentication scheme is defined.

### Task 8.3 — Document health endpoints

**Acceptance criteria:**
- [ ] Liveness endpoint is documented.
- [ ] Readiness endpoint is documented.
- [ ] Response schemas are accurate.

### Task 8.4 — Document public endpoints

Document:
- Profile.
- Projects.
- Project categories.
- Technologies.
- Experience.
- Education.
- Skills.
- Contact messages.

**Acceptance criteria:**
- [ ] Paths and methods match the implementation.
- [ ] Query parameters are documented.
- [ ] Request and response schemas are accurate.
- [ ] Error responses are included.

### Task 8.5 — Document administrative endpoints

**Acceptance criteria:**
- [ ] Protected endpoints are marked as requiring bearer authentication.
- [ ] CRUD request schemas are documented.
- [ ] Authorization errors are documented.
- [ ] Examples are valid.

### Task 8.6 — Expose Swagger UI

Suggested route:

```text
/api-docs
```

**Acceptance criteria:**
- [ ] Swagger UI loads.
- [ ] OpenAPI JSON is accessible.
- [ ] Protected endpoint authorization can be tested through Swagger.
- [ ] Production exposure is configurable.

### Task 8.7 — Run the backend test suite

**Objective:** Verify the implemented backend.

Test:
- Public endpoint access.
- Administrator authorization.
- CRUD behavior.
- Validation.
- Pagination.
- Contact message handling.
- Storage operations.
- Error responses.

**Acceptance criteria:**
- [ ] Unit tests pass.
- [ ] Integration tests pass.
- [ ] API tests pass.
- [ ] TypeScript compilation passes.
- [ ] No critical security test fails.

---

# PHASE 9 — Frontend Foundation

## Goal

Create the React application shell and reusable frontend infrastructure.

### Task 9.1 — Initialize the React application

**Objective:** Create the Vite React TypeScript application.

**Acceptance criteria:**
- [ ] Application starts.
- [ ] TypeScript works.
- [ ] Production build succeeds.
- [ ] Workspace dependencies resolve correctly.

### Task 9.2 — Configure Tailwind CSS

**Objective:** Establish the styling system.

**Acceptance criteria:**
- [ ] Tailwind is configured.
- [ ] Utility classes work.
- [ ] Global CSS is centralized.
- [ ] Responsive breakpoints are available.

### Task 9.3 — Configure shadcn/ui

**Objective:** Establish reusable accessible UI primitives.

**Acceptance criteria:**
- [ ] Component conventions are configured.
- [ ] A sample button component renders.
- [ ] Components can be added consistently.

### Task 9.4 — Configure React Router

**Objective:** Establish application navigation.

Initial routes:

```text
/
 /about
 /projects
 /projects/:slug
 /experience
 /contact
 /login
 /admin
 /admin/projects
 /admin/projects/new
 /admin/projects/:id/edit
 /admin/messages
```

**Acceptance criteria:**
- [ ] Routes render independently.
- [ ] Unknown routes display a not-found page.
- [ ] Admin route protection can be added without changing public routing.

### Task 9.5 — Configure TanStack Query

**Objective:** Establish server-state management.

**Acceptance criteria:**
- [ ] Query client is configured.
- [ ] Query provider wraps the application.
- [ ] Default retry and cache behavior is documented.
- [ ] Queries can be invalidated after mutations.

### Task 9.6 — Configure the API client

**Objective:** Centralize HTTP communication.

Create:

```text
apps/web/src/lib/api/
├── api-client.ts
├── api-error.ts
└── endpoints.ts
```

**Acceptance criteria:**
- [ ] Base URL comes from environment configuration.
- [ ] JSON requests work.
- [ ] Bearer token can be attached when available.
- [ ] API errors are normalized.
- [ ] Components do not construct raw API URLs independently.

### Task 9.7 — Configure React Hook Form and Zod

**Objective:** Establish reusable form handling.

**Acceptance criteria:**
- [ ] Form validation works.
- [ ] Zod schemas can be integrated.
- [ ] Validation messages are accessible.
- [ ] A sample form passes valid and invalid input tests.

### Task 9.8 — Configure frontend global styles and design tokens

**Objective:** Establish the portfolio's visual foundation.

Define:
- Typography.
- Color tokens.
- Spacing.
- Content widths.
- Border radius.
- Shadows.
- Responsive container rules.

**Acceptance criteria:**
- [ ] Design tokens are centralized.
- [ ] Components use the shared tokens.
- [ ] No unnecessary per-page styling duplication is introduced.

### Task 9.9 — Create the shared layout

**Objective:** Implement the global page structure.

Components:

```text
Header
Navigation
MainContent
Footer
MobileNavigation
```

**Acceptance criteria:**
- [ ] Layout works on mobile.
- [ ] Layout works on desktop.
- [ ] Navigation is keyboard accessible.
- [ ] Footer is shared across public pages.

### Task 9.10 — Create reusable loading, error, and empty states

**Objective:** Standardize API-dependent UI states.

**Acceptance criteria:**
- [ ] Loading state exists.
- [ ] Error state exists.
- [ ] Empty state exists.
- [ ] Components can reuse these states.

---

# PHASE 10 — Public Portfolio UI

## Goal

Build the public-facing website using real API data.

### Task 10.1 — Create the homepage hero section

**Objective:** Present the professional identity.

Include:
- Name.
- Professional headline.
- Short introduction.
- Primary call to action.
- Secondary navigation action.

**Acceptance criteria:**
- [ ] Content is retrieved from the profile API.
- [ ] Layout works on narrow screens.
- [ ] Links work.
- [ ] Missing optional profile content does not break rendering.

### Task 10.2 — Create the homepage featured projects section

**Objective:** Display selected projects.

**Acceptance criteria:**
- [ ] Data comes from `/projects/featured`.
- [ ] Project cards link to their detail pages.
- [ ] Loading, error, and empty states work.
- [ ] Cards adapt to mobile layouts.

### Task 10.3 — Create the homepage experience preview

**Objective:** Display a short professional experience summary.

**Acceptance criteria:**
- [ ] Data comes from the experience API.
- [ ] Current employment is displayed correctly.
- [ ] Date ranges are formatted consistently.

### Task 10.4 — Create the homepage contact call to action

**Objective:** Make it easy for visitors to initiate contact.

**Acceptance criteria:**
- [ ] Contact page link works.
- [ ] Public contact links are sourced from profile data.
- [ ] Missing contact methods are hidden gracefully.

### Task 10.5 — Create the About page

**Objective:** Present biography, education, and professional profile.

**Acceptance criteria:**
- [ ] Biography comes from the profile API.
- [ ] Education comes from the education API.
- [ ] Content is readable on mobile.
- [ ] Empty optional fields are handled gracefully.

### Task 10.6 — Create the Projects listing page

**Objective:** Display the full published project catalogue.

**Acceptance criteria:**
- [ ] Data comes from `/projects`.
- [ ] Project cards show status accurately.
- [ ] Pagination or incremental loading works.
- [ ] Loading and error states work.

### Task 10.7 — Implement project category filters

**Objective:** Allow visitors to filter projects by category.

**Acceptance criteria:**
- [ ] Categories come from the API.
- [ ] Selecting a category updates the URL query parameters.
- [ ] Refreshing the page preserves the filter.
- [ ] Empty filter results display an appropriate message.

### Task 10.8 — Implement project search

**Objective:** Allow visitors to search project titles and summaries.

**Acceptance criteria:**
- [ ] Search input works.
- [ ] Search is reflected in the URL.
- [ ] API search is used.
- [ ] Clearing search restores the unfiltered catalogue.

### Task 10.9 — Create project detail pages

**Objective:** Display detailed project case studies.

Include:
- Project overview.
- Problem.
- Solution.
- Personal contribution.
- Features.
- Technologies.
- Images.
- Demo link where available.
- Repository/live links where available.

**Acceptance criteria:**
- [ ] Page uses the project slug.
- [ ] Data comes from `/projects/:slug`.
- [ ] Unknown projects display a not-found page.
- [ ] Optional sections are hidden when unavailable.
- [ ] Project status is visible and accurate.

### Task 10.10 — Create the Experience page

**Objective:** Present professional history.

**Acceptance criteria:**
- [ ] Data comes from `/experience`.
- [ ] Current roles are identifiable.
- [ ] Responsibilities are readable.
- [ ] Mobile layout is usable.

### Task 10.11 — Create the Skills section

**Objective:** Present technical capabilities by category.

Suggested categories include:
- Software Development.
- Programming Languages.
- Networking and Infrastructure.
- Databases.
- Tools and Platforms.

**Acceptance criteria:**
- [ ] Data comes from the skills API.
- [ ] Skills are grouped correctly.
- [ ] Proficiency labels do not imply unearned certifications.

### Task 10.12 — Create the Contact page

**Objective:** Provide a functional contact form.

Fields:
- Name.
- Email.
- Subject.
- Message.

**Acceptance criteria:**
- [ ] Form validates locally.
- [ ] Valid submission calls the contact API.
- [ ] Successful submission displays confirmation.
- [ ] API validation errors are displayed.
- [ ] Loading state prevents accidental duplicate submission.
- [ ] Mobile keyboard behavior is usable.

### Task 10.13 — Add SEO metadata

**Objective:** Improve search and link previews.

**Acceptance criteria:**
- [ ] Each public page has an appropriate title.
- [ ] Descriptions are present.
- [ ] Canonical URLs are configured appropriately.
- [ ] Social preview metadata is configured.
- [ ] Project detail pages have project-specific metadata.

### Task 10.14 — Add a custom not-found page

**Acceptance criteria:**
- [ ] Unknown frontend routes display a not-found page.
- [ ] Visitors can navigate back to the homepage.
- [ ] The page is responsive.

---

# PHASE 11 — Admin Dashboard

## Goal

Provide a functional content-management interface without requiring direct database editing.

### Task 11.1 — Create the admin layout

**Objective:** Establish the protected dashboard shell.

Include:
- Sidebar/navigation.
- Header.
- Main content area.
- Logout action.

**Acceptance criteria:**
- [ ] Admin layout is separate from the public layout.
- [ ] Mobile navigation works.
- [ ] Protected route behavior works.

### Task 11.2 — Create the dashboard overview

**Objective:** Display administrative summary information.

**Acceptance criteria:**
- [ ] Data comes from `/admin/dashboard`.
- [ ] Project counts are accurate.
- [ ] Unread messages are displayed.
- [ ] Loading and error states work.

### Task 11.3 — Create the project management list

**Objective:** Display all projects to the administrator.

**Acceptance criteria:**
- [ ] Published and unpublished projects are visible.
- [ ] Status is displayed.
- [ ] Edit action works.
- [ ] New project action works.

### Task 11.4 — Create the project form

**Objective:** Build the reusable project create/edit form.

Fields:
- Title.
- Slug.
- Short description.
- Overview.
- Problem statement.
- Solution.
- Contribution.
- Category.
- Status.
- Project type.
- Featured state.
- Publication state.
- Start and end dates.
- Repository URL.
- Live URL.
- Technologies.

**Acceptance criteria:**
- [ ] Required fields are validated.
- [ ] Create mode works.
- [ ] Edit mode works.
- [ ] API errors are displayed.
- [ ] Form does not submit invalid data.

### Task 11.5 — Implement project creation UI

**Objective:** Connect the project form to the creation endpoint.

**Acceptance criteria:**
- [ ] Successful creation returns to the project list or detail screen.
- [ ] Duplicate slug errors are displayed.
- [ ] Query cache is invalidated appropriately.

### Task 11.6 — Implement project editing UI

**Objective:** Connect the project form to the update endpoint.

**Acceptance criteria:**
- [ ] Existing values load correctly.
- [ ] Partial updates work.
- [ ] Updated values appear in the dashboard.

### Task 11.7 — Implement project publishing controls

**Objective:** Allow the administrator to publish and unpublish projects.

**Acceptance criteria:**
- [ ] Publish action calls the publish endpoint.
- [ ] Unpublish action calls the unpublish endpoint.
- [ ] Current publication state is visible.
- [ ] Public catalogue reflects changes.

### Task 11.8 — Implement project archiving controls

**Objective:** Allow the administrator to archive projects.

**Acceptance criteria:**
- [ ] Archive action calls the archive endpoint.
- [ ] Archived status is visible.
- [ ] Archived projects disappear from the public catalogue.

### Task 11.9 — Create experience management UI

**Acceptance criteria:**
- [ ] Administrator can list experience records.
- [ ] Administrator can create records.
- [ ] Administrator can edit records.
- [ ] Administrator can delete records.

### Task 11.10 — Create education management UI

**Acceptance criteria:**
- [ ] Administrator can list education records.
- [ ] Administrator can create records.
- [ ] Administrator can edit records.
- [ ] Administrator can delete records.

### Task 11.11 — Create skills management UI

**Acceptance criteria:**
- [ ] Administrator can manage skills.
- [ ] Categories can be assigned.
- [ ] Display ordering can be changed.
- [ ] Invalid entries are rejected.

### Task 11.12 — Create technology management UI

**Acceptance criteria:**
- [ ] Administrator can create technologies.
- [ ] Administrator can edit technologies.
- [ ] Duplicate technology entries are prevented.
- [ ] Technology relationships are preserved.

### Task 11.13 — Create contact message inbox

**Acceptance criteria:**
- [ ] Administrator can view submitted messages.
- [ ] Unread messages are identifiable.
- [ ] Status filters work.
- [ ] Message details can be opened.

### Task 11.14 — Implement message status controls

**Acceptance criteria:**
- [ ] Administrator can mark a message as read.
- [ ] Administrator can mark a message as replied.
- [ ] Administrator can archive a message.
- [ ] UI updates after successful mutation.

### Task 11.15 — Create media library UI

**Acceptance criteria:**
- [ ] Administrator can view uploaded media.
- [ ] Media previews work.
- [ ] Alt text and captions are displayed.
- [ ] Deletion is protected by confirmation.

### Task 11.16 — Implement media upload UI

**Acceptance criteria:**
- [ ] Administrator can select an approved file.
- [ ] Upload progress or loading state is visible.
- [ ] Invalid files are rejected before submission where possible.
- [ ] Successful uploads appear in the media library.

### Task 11.17 — Implement profile editor

**Acceptance criteria:**
- [ ] Administrator can update public profile fields.
- [ ] Validation works.
- [ ] Changes appear on public pages after successful save.

---

# PHASE 12 — Project Demonstrations

## Goal

Add selected interactive demonstrations that showcase technical work without pretending to operate real production systems.

Demos must use synthetic data and must clearly identify simulation behavior.

### Task 12.1 — Create the demo routing structure

**Objective:** Establish a consistent place for project demos.

Suggested structure:

```text
apps/web/src/
└── features/
    └── demos/
        ├── components/
        ├── data/
        ├── hooks/
        └── pages/
```

**Acceptance criteria:**
- [ ] Demo routes are separate from normal project pages.
- [ ] Demo components can be loaded independently.
- [ ] Shared demo layout exists.
- [ ] Demos are clearly labelled as simulations where applicable.

### Task 12.2 — Define demo metadata

**Objective:** Establish a consistent demo configuration.

Metadata should include:
- Demo name.
- Associated project slug.
- Description.
- Simulation label.
- Route.
- Availability state.

**Acceptance criteria:**
- [ ] Demo metadata is typed.
- [ ] Project detail pages can link to configured demos.
- [ ] Missing demos do not produce broken links.

### Task 12.3 — Build the RegiPay demonstration

**Objective:** Demonstrate the event registration and payment workflow.

Use synthetic data.

Suggested interaction:
1. Enter attendee details.
2. Select an event or ticket.
3. Review the amount.
4. Simulate payment.
5. Display success or failure.

**Acceptance criteria:**
- [ ] Registration form validates.
- [ ] Ticket selection updates the displayed amount.
- [ ] Payment is clearly simulated.
- [ ] No real Paystack transaction is initiated.
- [ ] Demo works on mobile.

### Task 12.4 — Build the AutoDoc demonstration

**Objective:** Demonstrate an automotive diagnostics interface.

Use simulated vehicle data.

Suggested interaction:
- Select demo vehicle.
- Connect to simulated vehicle.
- Read diagnostic trouble codes.
- View simulated live data.
- Clear a simulated code.
- Display diagnostic history.

**Acceptance criteria:**
- [ ] All data is synthetic.
- [ ] Connection state is simulated.
- [ ] DTC scanning works within the simulation.
- [ ] No actual vehicle commands are sent.
- [ ] Demo is responsive.

### Task 12.5 — Build the KSJI Connect demonstration

**Objective:** Demonstrate membership and SMS automation.

Use synthetic members.

Suggested interaction:
- View member records.
- Select a member.
- Simulate birthday notification.
- Simulate payment appreciation message.
- View message history.

**Acceptance criteria:**
- [ ] Synthetic member records are used.
- [ ] No real SMS is sent.
- [ ] Message templates can be previewed.
- [ ] Demo is labelled as a simulation.

### Task 12.6 — Build the ForeSight demonstration

**Objective:** Demonstrate the concept of an AI-assisted financial ledger.

Use synthetic business transactions.

Suggested interaction:
- View sample sales and expenses.
- Record a simulated transaction.
- View a cash summary.
- Ask a sample financial question.
- Display a structured answer with supporting figures.

**Acceptance criteria:**
- [ ] No real financial data is used.
- [ ] The demo distinguishes recorded facts from estimates.
- [ ] Sample answers are traceable to displayed synthetic records.
- [ ] The interface does not claim to provide live accounting services.
- [ ] Mobile layout works.

### Task 12.7 — Build the network monitoring demonstration

**Objective:** Showcase networking and infrastructure knowledge.

Use a simulated network topology.

Suggested interaction:
- Display network nodes.
- Show device status.
- Show synthetic bandwidth/utilization data.
- Simulate an outage.
- Show how monitoring detects the event.

**Acceptance criteria:**
- [ ] No employer network is connected.
- [ ] Device names and addresses are synthetic.
- [ ] Status changes work within the simulation.
- [ ] Monitoring concepts are explained clearly.

### Task 12.8 — Create Huawei enterprise solution case studies

**Objective:** Present professional technical engagement and solution demonstrations responsibly.

Possible areas:
- Enterprise servers and storage.
- Network access points and switches.
- IdeaHub intelligent collaboration.
- CCTV solutions.
- Proof-of-concept demonstrations.

**Acceptance criteria:**
- [ ] Content accurately describes the owner's contribution.
- [ ] No confidential customer information is included.
- [ ] No proprietary diagrams or unpublished information are exposed.
- [ ] No employer endorsement is implied.
- [ ] Any purchase or deployment outcome is represented accurately and only where disclosure is permitted.

### Task 12.9 — Add demo navigation and return paths

**Acceptance criteria:**
- [ ] Project pages link to available demos.
- [ ] Demos provide a clear return path to their project page.
- [ ] Missing demo routes show a friendly not-found state.

### Task 12.10 — Test demos on mobile

**Acceptance criteria:**
- [ ] Controls fit narrow screens.
- [ ] No horizontal overflow occurs.
- [ ] Touch targets are usable.
- [ ] Text remains readable.
- [ ] Simulations work without a mouse.

---

# PHASE 13 — Progressive Web App

## Goal

Make the website installable and provide reliable access to previously cached public content.

### Task 13.1 — Configure the PWA plugin

**Objective:** Add `vite-plugin-pwa` or the selected Workbox integration.

**Acceptance criteria:**
- [ ] PWA plugin builds successfully.
- [ ] Service worker is generated.
- [ ] Normal development remains functional.

### Task 13.2 — Create the web app manifest

Include:
- Application name.
- Short name.
- Description.
- Start URL.
- Display mode.
- Theme color.
- Background color.
- Icons.

**Acceptance criteria:**
- [ ] Manifest is valid.
- [ ] App icons are available.
- [ ] Browser recognizes the application manifest.

### Task 13.3 — Configure application shell caching

**Objective:** Cache essential static application assets.

**Acceptance criteria:**
- [ ] Application shell is cached.
- [ ] Static assets are available after a successful first load.
- [ ] Cache versioning is configured.
- [ ] Old caches can be cleaned up.

### Task 13.4 — Configure public API caching

**Objective:** Cache selected public GET responses.

**Acceptance criteria:**
- [ ] Only appropriate public responses are cached.
- [ ] Administrative endpoints are excluded.
- [ ] Contact submissions are never queued or replayed accidentally.
- [ ] Cached content has a documented freshness policy.

### Task 13.5 — Create offline fallback

**Objective:** Provide a useful experience without a network connection.

**Acceptance criteria:**
- [ ] Offline state is detectable.
- [ ] Previously cached public content can be viewed where available.
- [ ] Unavailable content displays a clear offline message.
- [ ] The interface does not imply that stale data is live.

### Task 13.6 — Implement installability checks

**Acceptance criteria:**
- [ ] Manifest is valid.
- [ ] Service worker registers successfully.
- [ ] Required icons exist.
- [ ] Browser install prompt behavior is tested on supported devices.

### Task 13.7 — Test PWA update behavior

**Acceptance criteria:**
- [ ] New application versions are detected.
- [ ] Users can receive updates without inconsistent cached assets.
- [ ] Cache cleanup does not remove essential current assets.

### Task 13.8 — Test offline behavior

**Acceptance criteria:**
- [ ] Initial online load works.
- [ ] Subsequent offline load works for cached content.
- [ ] Uncached API requests fail gracefully.
- [ ] Admin operations are unavailable offline.
- [ ] No sensitive admin responses are stored in public caches.

---

# PHASE 14 — Quality, Security, and Accessibility

## Goal

Verify that the complete application is stable, secure, responsive, and accessible.

### Task 14.1 — Configure ESLint

**Acceptance criteria:**
- [ ] Frontend and backend lint successfully.
- [ ] TypeScript rules are enabled.
- [ ] Rules are consistent across workspaces.

### Task 14.2 — Configure formatting

**Acceptance criteria:**
- [ ] Prettier is configured.
- [ ] Formatting scripts work.
- [ ] Markdown and source files follow consistent formatting.

### Task 14.3 — Add frontend unit tests

Test:
- Utility functions.
- Formatters.
- Validation schemas.
- API response mappers.
- State-related logic.

**Acceptance criteria:**
- [ ] Unit tests pass.
- [ ] Important logic has meaningful assertions.

### Task 14.4 — Add component tests

Test:
- Navigation.
- Project cards.
- Project filters.
- Contact form.
- Admin project form.
- Loading and error states.

**Acceptance criteria:**
- [ ] Components render correctly.
- [ ] User interactions work.
- [ ] Invalid form submissions are handled.
- [ ] Tests do not rely on production APIs.

### Task 14.5 — Add API integration tests

Test:
- Public content retrieval.
- Admin authorization.
- CRUD operations.
- Contact submissions.
- Pagination.
- Validation.
- Error handling.

**Acceptance criteria:**
- [ ] Tests pass against an isolated test database or controlled test environment.
- [ ] Production data is never modified by tests.

### Task 14.6 — Add end-to-end tests

Use Playwright.

Essential user journeys:

1. Visitor opens homepage.
2. Visitor browses projects.
3. Visitor opens a project case study.
4. Visitor submits a contact message.
5. Administrator logs in.
6. Administrator creates a project.
7. Administrator edits and publishes a project.
8. Administrator views a contact message.
9. Visitor sees the published project.

**Acceptance criteria:**
- [ ] Critical journeys pass.
- [ ] Tests use controlled data.
- [ ] Failures produce useful diagnostic output.

### Task 14.7 — Test mobile responsiveness

Test at representative widths:

```text
320px
375px
390px
768px
1024px
1440px
```

**Acceptance criteria:**
- [ ] No unintended horizontal overflow.
- [ ] Navigation works.
- [ ] Forms are usable.
- [ ] Project cards adapt.
- [ ] Text remains readable.
- [ ] Images scale correctly.

### Task 14.8 — Perform accessibility checks

**Acceptance criteria:**
- [ ] Interactive elements are keyboard accessible.
- [ ] Focus indicators are visible.
- [ ] Images have appropriate alternative text.
- [ ] Form fields have labels.
- [ ] Color contrast is sufficient.
- [ ] Semantic HTML is used.
- [ ] Reduced-motion preferences are respected.

Target WCAG 2.2 AA practices.

### Task 14.9 — Review backend security

Check:
- Authentication.
- Authorization.
- CORS.
- Rate limiting.
- Input validation.
- File upload restrictions.
- Secret management.
- Error handling.
- Logging.
- Database access.

**Acceptance criteria:**
- [ ] No critical security issue remains.
- [ ] Public endpoints expose only public data.
- [ ] Administrative endpoints reject unauthorized access.
- [ ] Secrets are absent from frontend bundles and Git history.

### Task 14.10 — Verify production build

**Acceptance criteria:**
- [ ] Frontend builds.
- [ ] Backend builds.
- [ ] Shared packages build.
- [ ] Type checking passes.
- [ ] Linting passes.
- [ ] Automated tests pass.

---

# PHASE 15 — Deployment and Release

## Goal

Deploy the frontend and backend and connect them to production Supabase services.

### Task 15.1 — Prepare production Supabase configuration

**Acceptance criteria:**
- [ ] Production database is configured.
- [ ] Production Storage bucket exists.
- [ ] Authentication configuration is correct.
- [ ] Allowed frontend URLs are configured.
- [ ] Credentials are stored securely.

### Task 15.2 — Configure production environment variables

**Acceptance criteria:**
- [ ] Backend production variables are configured.
- [ ] Frontend public variables are configured.
- [ ] No development secrets are reused unintentionally.
- [ ] Service-role key remains backend-only.

### Task 15.3 — Deploy the backend API

Suggested hosting: Render or Railway.

**Acceptance criteria:**
- [ ] API deploys successfully.
- [ ] Production health endpoint returns `200`.
- [ ] Readiness endpoint checks the production database.
- [ ] Logs are accessible.
- [ ] HTTPS is enabled.

### Task 15.4 — Deploy the frontend

Suggested hosting: Vercel.

**Acceptance criteria:**
- [ ] Frontend deploys successfully.
- [ ] Production API URL is configured.
- [ ] Public pages load.
- [ ] PWA assets are served correctly.
- [ ] HTTPS is enabled.

### Task 15.5 — Configure CORS for production

**Acceptance criteria:**
- [ ] Production frontend origin is allowed.
- [ ] Unapproved origins are rejected.
- [ ] Development origins are not unnecessarily allowed in production.

### Task 15.6 — Apply production database migrations

**Acceptance criteria:**
- [ ] Production migration completes.
- [ ] Database schema matches the expected version.
- [ ] Migration output is reviewed.
- [ ] No development seed data is accidentally inserted.

### Task 15.7 — Add production content

**Objective:** Populate the portfolio with reviewed content.

Initial content inventory:

- Professional profile.
- Education.
- Professional experience.
- Technical skills.
- AutoDoc Diagnostics Interface.
- RegiPay.
- KSJI Connect.
- ForeSight.
- Network monitoring and infrastructure case study.
- Huawei enterprise solutions case studies.

**Acceptance criteria:**
- [ ] Every published entry has been reviewed.
- [ ] Project status is accurate.
- [ ] Personal contribution is accurately described.
- [ ] Images and links are correct.
- [ ] Confidential information is excluded.
- [ ] Demos work before being advertised.

### Task 15.8 — Configure custom domain

**Acceptance criteria:**
- [ ] Domain points to the frontend.
- [ ] API hostname is configured if using a separate API subdomain.
- [ ] DNS records are correct.
- [ ] HTTPS certificates are active.

### Task 15.9 — Configure CI checks

Use GitHub Actions.

Run on pull requests:
- Install dependencies.
- Lint.
- Typecheck.
- Test.
- Build.

**Acceptance criteria:**
- [ ] Workflow runs on pull requests.
- [ ] Failed checks prevent a successful CI result.
- [ ] Secrets are supplied through repository/environment secrets.

### Task 15.10 — Perform production smoke tests

Verify:
- Homepage.
- Profile.
- Project listing.
- Project detail.
- Contact submission.
- Admin login.
- Admin project management.
- Media display.
- PWA installation.
- Offline fallback.

**Acceptance criteria:**
- [ ] Critical routes work in production.
- [ ] No development API URL is used.
- [ ] No critical browser console error remains.
- [ ] No critical backend error remains.

---

# 3. Recommended project content inventory

The following entries should be considered when populating the portfolio. They are content candidates, not automatic claims of completed production deployments.

| Project / Experience | Suggested presentation |
|---|---|
| AutoDoc Diagnostics Interface | Automotive diagnostics case study and simulated interactive demo |
| RegiPay | Event registration and payment workflow case study and simulated demo |
| KSJI Connect | Membership and SMS automation case study and simulated demo |
| ForeSight | AI-assisted small-business financial ledger case study and simulated demo |
| Network monitoring and infrastructure | Technical case study and simulated network monitoring dashboard |
| Huawei enterprise solutions | Professional solution demonstrations and contribution-focused case studies |
| Vobiss Solutions | Networking and NOC experience |
| Rainbow IT | IT support and computer troubleshooting experience |
| Huawei Ghana | National Service and enterprise IT solution engagement experience |

### Content accuracy rules

- Distinguish personal projects from professional work.
- Distinguish completed work from prototypes and ongoing projects.
- Identify the actual contribution made.
- Do not imply that a simulated demo connects to a real network, vehicle, payment provider, or financial account.
- Do not publish confidential employer or customer information.
- Do not publish private member or customer records.
- Confirm that screenshots and logos are permitted for public use.

---

# 4. Suggested implementation milestones

The milestones below are checkpoints, not permission to skip individual tasks.

| Milestone | Scope | Completion condition |
|---|---|---|
| M1 | Repository and backend foundation | Express API starts and health endpoint works |
| M2 | Database | Prisma schema migrates and seed data loads |
| M3 | Public API | All public read endpoints and contact submission work |
| M4 | Authentication and admin API | Protected CRUD endpoints work |
| M5 | Backend documentation | Swagger and backend tests are complete |
| M6 | Frontend foundation | React app, routing, API client, and shared layout work |
| M7 | Public website | All public portfolio pages consume real API data |
| M8 | Admin dashboard | Portfolio content can be managed through the UI |
| M9 | Demos | Selected project simulations work |
| M10 | PWA | Installation and offline behavior work |
| M11 | Quality assurance | Critical tests, accessibility, and security checks pass |
| M12 | Production release | Frontend, API, and database operate in production |

---

# 5. Implementation rules for an AI coding agent

These rules apply whenever an AI coding assistant is used to execute tasks.

## 5.1 One task at a time

The agent must execute only the task explicitly assigned.

It must not:
- Start the next task automatically.
- Implement several tasks because they appear related.
- Rewrite unrelated files.
- Introduce new libraries without justification.
- Change architecture decisions without approval.

## 5.2 Inspect before modifying

Before implementation, the agent should:

1. Inspect the relevant files.
2. Check existing conventions.
3. Identify dependencies.
4. State the intended modifications.
5. Implement the requested task.

Do not assume a file is empty or create a duplicate implementation without inspecting it.

## 5.3 Test before reporting completion

The agent must run the verification commands listed in the task.

If a command cannot run because a dependency or environment variable is missing, it must report the limitation rather than claiming success.

## 5.4 Report format

After each task, the agent must return:

```text
TASK: 2.1 — Initialize the API workspace

STATUS: COMPLETED / BLOCKED / FAILED

SUMMARY:
Brief description of the implementation.

FILES CREATED:
- path/to/file

FILES MODIFIED:
- path/to/file

TESTS EXECUTED:
- command
- result

ACCEPTANCE CRITERIA:
- [x] Criterion 1
- [x] Criterion 2

ISSUES:
- None / description

NEXT TASK:
2.2 — Create the API entry point

WAITING FOR APPROVAL.
```

The agent must stop after this report.

## 5.5 Handling failures

If a task fails:

1. Identify the actual cause.
2. Report the error.
3. Avoid unrelated fixes.
4. Propose the smallest correction.
5. Wait for approval if the correction changes scope or architecture.

Do not mark a task complete merely because the code was written.

---

# 6. First implementation task

The first task to execute is:

**Task 1.1 — Initialize the Git repository.**

Do not begin Phase 2 until Phase 1 has been completed and verified.

**End of Implementation Tasks.**