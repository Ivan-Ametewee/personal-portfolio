# Personal Portfolio Website --- System Architecture

**Document:** `system-architecture.md`\
**Status:** Proposed architecture\
**Version:** 1.0\
**Frontend:** React + TypeScript + Vite\
**Backend:** Node.js + Express + TypeScript\
**Database:** Supabase PostgreSQL\
**ORM:** Prisma\
**Application type:** Responsive Progressive Web App (PWA)\
**Repository model:** pnpm monorepo

------------------------------------------------------------------------

## 1. Purpose

This document defines the system architecture for a full-stack personal
portfolio website. The website is intended to be a professional
engineering showcase, not merely an online CV. It will present the
owner's profile, education, professional experience, technical skills,
software projects, infrastructure work, and selected interactive project
demonstrations.

The platform must:

-   Present a complete and credible professional profile.
-   Include all known projects and substantial technical initiatives.
-   Clearly distinguish completed work, prototypes, concepts, and
    ongoing work.
-   Provide project case-study pages with architecture, technologies,
    features, and lessons learned.
-   Offer interactive demonstrations where technically appropriate.
-   Work well on mobile, tablet, and desktop.
-   Be installable as a PWA and provide useful offline access to
    previously cached public content.
-   Expose a versioned REST API through a Node.js backend.
-   Store structured portfolio content in Supabase PostgreSQL.
-   Provide a secure administration area for managing published content.
-   Be maintainable and extensible as new projects and experiences are
    added.

### 1.1 Content integrity

The portfolio must not imply that a prototype is a production deployment
or that participation in a professional engagement means sole ownership
of the entire solution. Each entry must identify the owner's actual
contribution and use accurate project status labels.

Potential project entries include:

1.  AutoDoc Diagnostics Interface --- React Native / Expo automotive
    diagnostics application.
2.  RegiPay --- event registration and payment workflow application.
3.  KSJI Connect --- membership and SMS automation workflow.
4.  Konta / ForeSight --- AI-assisted small-business financial ledger
    and analysis application.
5.  Enterprise Network Monitoring --- networking and infrastructure
    experience presented through a clearly labelled simulation.
6.  Huawei Enterprise IT Solutions --- professional solution
    demonstrations and case studies, subject to confidentiality
    restrictions.
7.  Relevant professional initiatives from Rainbow IT, Vobiss Solutions,
    and Huawei Ghana.

The project catalogue is a content inventory, not a claim that every
listed initiative is a completed standalone product. Before publication,
verify each description, date, technology, contribution, screenshot, and
public link.

------------------------------------------------------------------------

## 2. Architectural principles

  -----------------------------------------------------------------------
  Principle                           Application
  ----------------------------------- -----------------------------------
  Modular design                      Organize the codebase by business
                                      feature and responsibility.

  API-driven                          The browser communicates with the
                                      application backend through REST
                                      APIs.

  Server as source of truth           Published portfolio content and
                                      administrative records are owned by
                                      the backend/database.

  Explicit state ownership            Use the appropriate state store for
                                      server, local, URL, form, and
                                      offline state.

  Mobile-first                        Design for narrow screens first and
                                      progressively enhance larger
                                      layouts.

  Offline-aware                       Cache the application shell and
                                      selected public GET responses; do
                                      not promise offline writes unless a
                                      reliable queue is implemented.

  Secure by default                   Validate inputs, authenticate
                                      administrative requests, authorize
                                      every protected operation, and
                                      protect secrets.

  Observable                          Log operational events and expose
                                      liveness/readiness checks without
                                      leaking secrets.

  Accessible                          Target WCAG 2.2 AA practices,
                                      including keyboard support and
                                      adequate contrast.

  Content accuracy                    Label demos and project status
                                      accurately; do not expose
                                      confidential customer or employer
                                      information.
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 3. Technology decisions

### 3.1 Frontend

  -----------------------------------------------------------------------
  Technology                          Responsibility
  ----------------------------------- -----------------------------------
  React                               Component-based user interface

  TypeScript                          Static typing

  Vite                                Development server and production
                                      bundler

  React Router                        Client-side routing

  Tailwind CSS                        Responsive styling and design
                                      tokens

  shadcn/ui                           Accessible, reusable UI primitives

  TanStack Query                      Server-state fetching, caching,
                                      mutations, and invalidation

  Zustand                             Small amount of genuinely global
                                      client-side UI state

  React Hook Form                     Form state and validation
                                      integration

  Zod                                 Runtime validation for client-side
                                      forms and shared contracts

  Framer Motion                       Restrained transitions and motion

  Lucide React                        Icons

  vite-plugin-pwa / Workbox           PWA manifest and service-worker
                                      tooling
  -----------------------------------------------------------------------

### 3.2 Backend

  Technology           Responsibility
  -------------------- ---------------------------------------------
  Node.js              JavaScript runtime
  Express.js           HTTP application framework
  TypeScript           Backend type safety
  Prisma               Database client, schema, and migrations
  Zod                  Request validation
  Supabase Auth        Administrator identity and session issuance
  Supabase Storage     Media storage
  Helmet               HTTP security headers
  CORS middleware      Explicit browser-origin policy
  express-rate-limit   Request throttling
  Pino                 Structured logging
  Swagger / OpenAPI    REST API documentation

### 3.3 Data and infrastructure

  -----------------------------------------------------------------------
  Technology                          Responsibility
  ----------------------------------- -----------------------------------
  Supabase PostgreSQL                 Relational database

  Supabase Storage                    Profile images, project thumbnails,
                                      galleries, CV files

  GitHub                              Source control and collaboration

  pnpm workspaces                     Monorepo package management

  GitHub Actions                      CI checks and deployment workflows

  Vercel                              Suggested frontend hosting

  Render or Railway                   Suggested Node.js API hosting

  Custom domain                       Public portfolio identity
  -----------------------------------------------------------------------

These deployment providers are replaceable. Application code must not
depend on provider-specific behavior unless isolated behind an adapter.

------------------------------------------------------------------------

## 4. System context and high-level architecture

``` mermaid
flowchart TB
    Visitor[Public visitor]
    Admin[Portfolio administrator]
    Browser[React PWA]
    API[Node.js / Express REST API]
    Auth[Supabase Auth]
    DB[(Supabase PostgreSQL)]
    Storage[(Supabase Storage)]
    Email[Optional email provider]

    Visitor --> Browser
    Admin --> Browser
    Browser -->|HTTPS / JSON| API
    API -->|Verify access token| Auth
    API -->|Prisma queries| DB
    API -->|Upload / delete media| Storage
    API -.->|Optional notification| Email
```

### 4.1 Runtime responsibilities

**React PWA**

-   Renders public pages and the protected admin interface.
-   Requests public and administrative data from the REST API.
-   Owns transient UI state and demo simulation state.
-   Uses TanStack Query for API caching and mutations.
-   Provides offline access to eligible cached public content.

**Express API**

-   Defines the versioned REST contract.
-   Validates and normalizes incoming requests.
-   Verifies Supabase access tokens for protected operations.
-   Enforces administrator authorization.
-   Executes application rules.
-   Accesses PostgreSQL through Prisma.
-   Manages uploads through a storage adapter.
-   Returns consistent JSON responses.

**Supabase**

-   Hosts PostgreSQL.
-   Provides administrator authentication.
-   Stores uploaded media.
-   Provides database backup and operational capabilities according to
    the selected Supabase plan.

### 4.2 Trust boundaries

1.  The browser is untrusted. Never rely on frontend checks for
    authorization.
2.  Public API routes must return published content only.
3.  Administrative API routes must verify identity and role on every
    request.
4.  The Supabase service-role key and database credentials must exist
    only in backend secrets.
5.  Public media may use public storage URLs; private media must use
    controlled access or signed URLs.
6.  Demo data must be synthetic and must not expose real financial,
    vehicle, member, customer, or employer information.

------------------------------------------------------------------------

## 5. Monorepo layout

``` text
personal-portfolio/
├── apps/
│   ├── web/                         # React PWA
│   └── api/                         # Express REST API
├── packages/
│   ├── shared-types/                # Shared API/domain types
│   ├── validation/                  # Shared Zod schemas where appropriate
│   └── config/                      # Shared lint/TypeScript configuration
├── docs/
│   ├── architecture/
│   │   ├── system-architecture.md
│   │   ├── database-schema.md
│   │   ├── api-specification.md
│   │   ├── frontend-architecture.md
│   │   └── security-architecture.md
│   ├── projects/
│   │   ├── autodoc.md
│   │   ├── regipay.md
│   │   ├── ksji-connect.md
│   │   ├── foresight.md
│   │   ├── network-monitoring.md
│   │   └── enterprise-solutions.md
│   └── planning/
│       ├── implementation-roadmap.md
│       └── tasks.md
├── .github/
│   └── workflows/
├── .env.example
├── .gitignore
├── package.json
├── pnpm-workspace.yaml
├── tsconfig.base.json
└── README.md
```

### 5.1 Frontend structure

``` text
apps/web/
├── public/
│   ├── icons/
│   ├── images/
│   ├── manifest.webmanifest
│   └── robots.txt
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── router.tsx
│   │   ├── providers.tsx
│   │   └── query-client.ts
│   ├── assets/
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── navigation/
│   │   └── shared/
│   ├── features/
│   │   ├── home/
│   │   ├── about/
│   │   ├── projects/
│   │   │   ├── components/
│   │   │   ├── pages/
│   │   │   ├── hooks/
│   │   │   ├── services/
│   │   │   ├── types/
│   │   │   └── utils/
│   │   ├── experience/
│   │   ├── skills/
│   │   ├── education/
│   │   ├── contact/
│   │   ├── demos/
│   │   │   ├── autodoc/
│   │   │   ├── regipay/
│   │   │   ├── ksji-connect/
│   │   │   ├── foresight/
│   │   │   ├── network-monitoring/
│   │   │   └── enterprise-solutions/
│   │   └── admin/
│   ├── hooks/
│   ├── lib/
│   │   ├── api-client.ts
│   │   ├── query-keys.ts
│   │   ├── utils.ts
│   │   └── validators.ts
│   ├── store/
│   │   ├── ui.store.ts
│   │   ├── theme.store.ts
│   │   └── demo.store.ts
│   ├── types/
│   ├── styles/
│   └── config/
├── .env.example
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

**Directory responsibilities**

  -----------------------------------------------------------------------
  Directory                           Responsibility
  ----------------------------------- -----------------------------------
  `app/`                              Bootstrap, routing, providers, and
                                      query client

  `components/ui/`                    Generic accessible primitives

  `components/layout/`                Header, footer, page shell, and
                                      navigation layouts

  `components/shared/`                Reusable loading, error, empty, and
                                      SEO components

  `features/`                         Feature-specific pages, components,
                                      hooks, and API functions

  `features/demos/`                   Isolated, lazy-loaded project
                                      simulations

  `features/admin/`                   Protected content management
                                      interface

  `hooks/`                            Cross-feature reusable React hooks

  `lib/`                              API client, query keys, and shared
                                      utilities

  `store/`                            Minimal global client state

  `types/`                            Frontend-specific types

  `styles/`                           Global styles and theme variables

  `config/`                           Site metadata and navigation
                                      configuration
  -----------------------------------------------------------------------

### 5.2 Backend structure

``` text
apps/api/
├── src/
│   ├── app.ts
│   ├── server.ts
│   ├── config/
│   │   ├── env.ts
│   │   ├── cors.ts
│   │   ├── database.ts
│   │   ├── logger.ts
│   │   └── swagger.ts
│   ├── middleware/
│   │   ├── authenticate.ts
│   │   ├── authorize.ts
│   │   ├── error-handler.ts
│   │   ├── not-found.ts
│   │   ├── rate-limiter.ts
│   │   ├── request-logger.ts
│   │   └── validate-request.ts
│   ├── modules/
│   │   ├── profile/
│   │   ├── projects/
│   │   ├── project-categories/
│   │   ├── technologies/
│   │   ├── experiences/
│   │   ├── skills/
│   │   ├── education/
│   │   ├── contact/
│   │   ├── media/
│   │   ├── admin/
│   │   └── health/
│   ├── services/
│   │   └── email.service.ts
│   ├── utils/
│   │   ├── api-response.ts
│   │   ├── async-handler.ts
│   │   ├── slug-generator.ts
│   │   └── pagination.ts
│   ├── types/
│   └── constants/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── .env.example
├── package.json
├── tsconfig.json
└── vitest.config.ts
```

Each backend feature module should follow a consistent structure:

``` text
projects/
├── projects.routes.ts
├── projects.controller.ts
├── projects.service.ts
├── projects.repository.ts
├── projects.schema.ts
├── projects.types.ts
└── projects.mapper.ts
```

-   **Routes:** bind HTTP methods and paths to middleware and
    controllers.
-   **Controllers:** translate HTTP input into service calls and format
    HTTP responses.
-   **Services:** implement application rules and coordinate
    repositories or external services.
-   **Repositories:** encapsulate Prisma queries.
-   **Schemas:** validate request parameters, query strings, and bodies.
-   **Types:** define module-specific types.
-   **Mappers:** convert persistence models to safe API response DTOs.

Keep controllers thin. Do not place database queries directly in
controllers.

------------------------------------------------------------------------

## 6. Frontend routing

Suggested public routes:

  Route               Page
  ------------------- -------------------------
  `/`                 Home
  `/about`            About
  `/projects`         Project catalogue
  `/projects/:slug`   Project case study
  `/experience`       Professional experience
  `/skills`           Technical skills
  `/education`        Education
  `/contact`          Contact form

Suggested admin routes:

  Route                        Page
  ---------------------------- -----------------------
  `/admin/login`               Administrator login
  `/admin`                     Admin overview
  `/admin/projects`            Project management
  `/admin/projects/new`        Create project
  `/admin/projects/:id/edit`   Edit project
  `/admin/experiences`         Experience management
  `/admin/skills`              Skill management
  `/admin/education`           Education management
  `/admin/media`               Media library
  `/admin/messages`            Contact inbox
  `/admin/profile`             Profile settings

Use route-level lazy loading for large pages and every interactive demo.
Public routes must not require authentication. Admin route guards
improve navigation UX, but backend authorization remains mandatory.

------------------------------------------------------------------------

## 7. State management and ownership

Do not put all state into a single global store. Give each kind of state
one clear owner.

  -----------------------------------------------------------------------
  State                   Owner                   Persistence
  ----------------------- ----------------------- -----------------------
  Project, experience,    TanStack Query          In-memory cache;
  skill, and education                            optional public offline
  API results                                     cache

  API mutation status     TanStack Query          In-memory

  Project category/filter URL search parameters   Browser URL
  selection                                       

  Search text             Component state or URL  Depends on whether it
                                                  should be shareable

  Current project         Route parameter         Browser history
                          (`:slug`)               

  Modal, accordion,       Local React state       None
  gallery selection                               

  Contact form values     React Hook Form         None by default

  Admin login session     Supabase Auth client    Supabase-supported
                                                  session persistence

  Global theme            Zustand                 Optional localStorage
                                                  persistence

  Mobile navigation       Local state or UI store None
  visibility                                      

  Demo simulation         State local to the      None by default
                          individual demo         

  Offline assets          Service worker Cache    Browser-managed
                          Storage                 

  Offline pending form    IndexedDB               Explicitly persisted
  queue, if later added                           
  -----------------------------------------------------------------------

### 7.1 TanStack Query

Use TanStack Query for data owned by the server:

-   `profile`
-   `projects`
-   `project detail`
-   `experiences`
-   `skills`
-   `education`
-   admin lists and detail records
-   contact message lists

Define centralized query keys. Invalidate relevant keys after successful
admin mutations.

Do not duplicate query results in Zustand.

### 7.2 Zustand

Use Zustand sparingly for global client preferences that are not
server-owned. Examples include theme selection and a small number of
global UI preferences.

Do not store secrets, privileged tokens, or private contact data in a
persisted Zustand store.

### 7.3 Demo isolation

Each demo must own its own state, mock data, and simulation logic. A
demo should not mutate the real portfolio database. If a demo needs
server behavior, expose a separate, rate-limited demo endpoint using
synthetic data and strict resource limits.

------------------------------------------------------------------------

## 8. REST API architecture

Use the base path `/api/v1`.

### 8.1 Public endpoints

  Method   Endpoint                Purpose
  -------- ----------------------- --------------------------------
  GET      `/profile`              Public profile
  GET      `/projects`             Published project list
  GET      `/projects/featured`    Featured published projects
  GET      `/projects/:slug`       Published project details
  GET      `/project-categories`   Project categories
  GET      `/technologies`         Technology catalogue
  GET      `/experiences`          Public professional experience
  GET      `/skills`               Public skills
  GET      `/skill-categories`     Skill categories
  GET      `/education`            Public education records
  POST     `/contact`              Submit a contact message
  GET      `/health`               Liveness check
  GET      `/health/ready`         Readiness check

### 8.2 Protected administrative endpoints

All endpoints below require a valid administrator identity and
authorization.

  Method   Endpoint                          Purpose
  -------- --------------------------------- -------------------------------------
  GET      `/admin/projects`                 List all projects, including drafts
  POST     `/admin/projects`                 Create project
  GET      `/admin/projects/:id`             Retrieve project for editing
  PATCH    `/admin/projects/:id`             Update project
  DELETE   `/admin/projects/:id`             Delete project
  POST     `/admin/projects/:id/publish`     Publish project
  POST     `/admin/projects/:id/unpublish`   Unpublish project
  POST     `/admin/experiences`              Create experience
  PATCH    `/admin/experiences/:id`          Update experience
  DELETE   `/admin/experiences/:id`          Delete experience
  POST     `/admin/skills`                   Create skill
  PATCH    `/admin/skills/:id`               Update skill
  DELETE   `/admin/skills/:id`               Delete skill
  POST     `/admin/education`                Create education record
  PATCH    `/admin/education/:id`            Update education record
  DELETE   `/admin/education/:id`            Delete education record
  GET      `/admin/messages`                 List contact messages
  GET      `/admin/messages/:id`             Read a message
  PATCH    `/admin/messages/:id`             Change message status
  DELETE   `/admin/messages/:id`             Delete a message
  POST     `/admin/media/upload`             Upload media
  DELETE   `/admin/media/:id`                Delete media

Swagger UI should be available at `/api/docs` in development and in any
production environment where public API documentation is intentionally
enabled.

### 8.3 Response conventions

Success:

``` json
{
  "success": true,
  "message": "Projects retrieved successfully",
  "data": [],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 0
  }
}
```

Error:

``` json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email address"
    }
  ]
}
```

Use appropriate HTTP status codes: 200, 201, 204, 400, 401, 403, 404,
409, 422, 429, and 500. Do not return stack traces or secret values to
clients.

For the initial project catalogue, page/limit pagination is sufficient.
Cursor pagination can be introduced if the dataset or query patterns
justify it.

------------------------------------------------------------------------

## 9. Authentication and authorization

Use Supabase Auth for the single portfolio administrator initially.

1.  The administrator signs in through the Supabase Auth client.
2.  Supabase issues an access token.
3.  The frontend sends the token as `Authorization: Bearer <token>` when
    calling protected API endpoints.
4.  The backend verifies the token using a trusted Supabase verification
    mechanism.
5.  The backend resolves the user's administrator role from trusted
    server-side data or trusted claims.
6.  The authorization middleware permits or rejects the operation.
7.  The service performs the operation only after authorization
    succeeds.

Do not trust a role value supplied in a request body, localStorage, or
arbitrary user-editable metadata. Do not assume that a valid Supabase
user is automatically an administrator.

For a single-admin deployment, an explicit allowlisted administrator
user ID in server configuration can be a simple initial authorization
policy. If roles are stored in a database, enforce access to the role
records appropriately.

------------------------------------------------------------------------

## 10. Supabase storage architecture

Suggested buckets:

  -----------------------------------------------------------------------
  Bucket                  Access                  Contents
  ----------------------- ----------------------- -----------------------
  `portfolio-public`      Public read;            Project thumbnails,
                          backend-controlled      public gallery images,
                          writes                  profile image

  `portfolio-private`     Private                 Draft media or files
                                                  that should not be
                                                  publicly accessible

  `portfolio-documents`   Public or signed access CV and selected
                          depending on policy     downloadable documents
  -----------------------------------------------------------------------

Storage paths should be predictable and organized:

``` text
portfolio-public/
├── profile/
│   └── profile-image.webp
├── projects/
│   ├── autodoc/
│   ├── regipay/
│   ├── ksji-connect/
│   ├── foresight/
│   ├── network-monitoring/
│   └── enterprise-solutions/
└── organizations/
```

The backend should validate file size, MIME type, extension, and upload
authorization. Generate safe storage names rather than trusting
user-supplied filenames. Delete or replace storage objects deliberately
so that database records do not point to missing files.

------------------------------------------------------------------------

## 11. PWA architecture

Use `vite-plugin-pwa` with Workbox.

### 11.1 Required PWA features

-   Valid web app manifest.
-   192px and 512px application icons.
-   Maskable icon.
-   Service worker.
-   Offline fallback page.
-   Application-shell caching.
-   Installability where supported.
-   Update notification.
-   Online/offline status indicator.
-   Responsive, touch-friendly layouts.

### 11.2 Caching policy

  -----------------------------------------------------------------------
  Resource                            Suggested strategy
  ----------------------------------- -----------------------------------
  App shell and versioned static      Precache
  assets                              

  Fonts and icons                     Cache-first with long-lived
                                      versioned assets

  Public project images               Cache-first or
                                      stale-while-revalidate

  Public GET API responses            Network-first or
                                      stale-while-revalidate with bounded
                                      cache

  Admin API responses                 Network only; never place in public
                                      caches

  Contact POST requests               Network only

  Authentication responses            Network only

  Demo mock data                      Bundle locally or use local
                                      deterministic fixtures
  -----------------------------------------------------------------------

Do not cache private responses in a cache accessible to the public
application shell. Clear or segregate user-specific caches on logout
where applicable.

### 11.3 Offline behavior

Offline users may view the app shell and previously cached public
content. Interactive demos based on local mock data may continue to
work. Contact submission, admin operations, fresh authentication, and
new content retrieval require connectivity.

Do not display a success message for a contact submission until the
server confirms receipt. An offline draft queue can be added later with
IndexedDB and clear pending/sent/failed states.

### 11.4 Responsive design

Use a mobile-first layout and test at minimum:

-   320--480px: small mobile.
-   481--640px: large mobile.
-   641--1024px: tablet.
-   1025--1440px: desktop.
-   1441px and above: large desktop.

Ensure keyboard accessibility, visible focus states, reduced-motion
support, semantic headings, labelled inputs, and adequate contrast.

------------------------------------------------------------------------

## 12. Interactive project demonstrations

Demos are isolated educational/showcase experiences. They are not
production copies of the original applications.

  -----------------------------------------------------------------------
  Demo                    Proposed interaction    Data source
  ----------------------- ----------------------- -----------------------
  AutoDoc                 Simulated vehicle       Local synthetic
                          connection, telemetry,  fixtures
                          fault scan, fault       
                          clearing, sample report 

  RegiPay                 Event selection,        Local synthetic
                          registration form,      fixtures
                          simulated payment       
                          result, confirmation    

  KSJI Connect            Sample member, birthday Local synthetic
                          trigger, message        fixtures
                          preview, simulated      
                          delivery log            

  Konta / ForeSight       Sample ledger,          Local synthetic
                          dashboard metrics,      financial data
                          sample natural-language 
                          questions               

  Network monitoring      Topology, device        Local synthetic
                          status, bandwidth,      topology
                          simulated alerts        

  Enterprise solutions    Selectable architecture Static structured
                          components and          content
                          explanatory details     
  -----------------------------------------------------------------------

### 12.1 Demo safety and accuracy

-   Clearly display "Interactive demo" or "Simulated data".
-   Do not use live payment credentials or initiate real charges.
-   Do not connect to a real vehicle or send control commands.
-   Do not send SMS to real phone numbers.
-   Do not use actual customer or employer network details.
-   Do not present synthetic financial figures as real business results.
-   Keep each demo's state isolated and resettable.
-   Lazy-load demo bundles so the homepage remains fast.

------------------------------------------------------------------------

## 13. Security architecture

### 13.1 Backend controls

-   HTTPS in production.
-   Helmet security headers.
-   Explicit CORS allowlist.
-   Zod validation for path, query, and body inputs.
-   Rate limiting on public and authentication-sensitive routes.
-   Strict request body size limits.
-   Authentication and authorization middleware.
-   Parameterized database access through Prisma.
-   Safe error handling.
-   Structured logs with sensitive data redacted.
-   Dependency auditing and regular updates.
-   Secure secret management in deployment environments.

### 13.2 Contact endpoint controls

-   Validate name, email, subject, and message.
-   Set maximum lengths.
-   Rate-limit by IP or another appropriate signal.
-   Add a honeypot field or CAPTCHA if spam becomes a problem.
-   Avoid exposing contact messages in public endpoints.
-   Do not log full message bodies or unnecessary personal data.

### 13.3 Secrets

Never commit:

-   Supabase service-role key.
-   Database password or connection URL.
-   Email provider credentials.
-   JWT signing secrets.
-   Private API tokens.

Frontend environment variables prefixed with `VITE_` are public at build
time. Only non-secret public configuration belongs there.

------------------------------------------------------------------------

## 14. Testing strategy

  -----------------------------------------------------------------------
  Layer                   Tools                   Coverage
  ----------------------- ----------------------- -----------------------
  Frontend unit           Vitest                  Utilities, hooks, state
                                                  logic

  Component               React Testing Library   Rendering, interaction,
                                                  forms

  Backend unit            Vitest                  Services, validation,
                                                  mapping

  API integration         Supertest               Routes, auth, errors,
                                                  database behavior

  End-to-end              Playwright              Visitor and admin
                                                  journeys

  PWA/performance         Lighthouse and browser  Installability,
                          tests                   accessibility,
                                                  performance, offline
                                                  behavior
  -----------------------------------------------------------------------

Critical end-to-end journeys:

1.  Visitor opens the homepage and navigates to a project.
2.  Visitor filters/searches projects and opens a project detail page.
3.  Visitor launches a demo and resets it.
4.  Visitor submits a valid contact message and receives server
    confirmation.
5.  Administrator signs in, creates a draft project, uploads media, and
    publishes it.
6.  Unauthenticated visitor is denied access to administrative
    endpoints.
7.  Offline visitor can view cached public content without being told
    that unavailable operations succeeded.

------------------------------------------------------------------------

## 15. Performance and SEO

### 15.1 Performance

-   Lazy-load routes and demo modules.
-   Use optimized WebP/AVIF images with responsive sizes.
-   Set image dimensions to reduce layout shifts.
-   Minimize font variants and use efficient font loading.
-   Avoid loading every demo on the homepage.
-   Paginate larger admin lists.
-   Index frequently filtered database columns.
-   Use appropriate cache headers.
-   Monitor API latency and error rates.

### 15.2 SEO

Provide unique metadata for each public route:

-   Title and description.
-   Canonical URL.
-   Open Graph metadata.
-   Social sharing image.
-   Sitemap.
-   Robots file.
-   Structured data for Person, CreativeWork, and relevant content where
    appropriate.

A plain Vite SPA does not automatically provide fully rendered HTML for
every route. If search visibility is important, add prerendering or
static generation for public portfolio routes while retaining the REST
backend. Evaluate this during implementation rather than assuming
client-side metadata alone guarantees indexing.

------------------------------------------------------------------------

## 16. Deployment and environments

Maintain separate local, staging, and production environments.

  -----------------------------------------------------------------------
  Environment       Frontend          API               Database
  ----------------- ----------------- ----------------- -----------------
  Local             Vite dev server   Local Express     Development
                                                        Supabase project
                                                        or local
                                                        PostgreSQL

  Staging           Preview           Staging API       Staging database
                    deployment                          

  Production        Vercel or         Render/Railway or Production
                    equivalent        equivalent        Supabase
  -----------------------------------------------------------------------

Suggested CI pipeline:

``` mermaid
flowchart TD
    A[Push / Pull Request] --> B[Install dependencies]
    B --> C[Lint and format checks]
    C --> D[Type checking]
    D --> E[Frontend tests]
    E --> F[Backend tests]
    F --> G[Build frontend and API]
    G --> H{All checks pass?}
    H -->|No| I[Block merge and report]
    H -->|Yes| J[Review and merge]
    J --> K[Deploy staging or production]
    K --> L[Smoke tests]
```

Use GitHub Actions for CI. Run Prisma migrations as a controlled
deployment step, with backups and a rollback/recovery plan appropriate
to the database change. Do not run destructive schema changes
automatically without review.

------------------------------------------------------------------------

## 17. Observability and operations

Provide:

-   `GET /api/v1/health` for process liveness.
-   `GET /api/v1/health/ready` for readiness, including required
    database connectivity.
-   Structured request logs.
-   Request IDs or correlation IDs.
-   Error monitoring.
-   Deployment health checks.
-   Database backup and restore procedures.
-   Alerts for sustained downtime or elevated error rates.

Health endpoints must not reveal connection strings, credentials,
internal hostnames, or stack traces.

------------------------------------------------------------------------

## 18. Implementation sequence

Recommended order:

1.  Repository and workspace foundation.
2.  Frontend and backend bootstrap.
3.  Supabase project and database schema.
4.  Prisma migrations and seed data.
5.  Backend configuration, health checks, validation, and error
    handling.
6.  Public read APIs.
7.  Core public portfolio pages.
8.  Project content and case-study pages.
9.  Contact endpoint and form.
10. Supabase Auth and admin authorization.
11. Admin content-management modules.
12. Media upload and storage.
13. AutoDoc and RegiPay demos.
14. Remaining demos.
15. PWA caching and installation.
16. SEO, accessibility, performance, and security audits.
17. CI/CD and production deployment.

Each task should be small, independently testable, and have explicit
acceptance criteria.

------------------------------------------------------------------------

## 19. Architecture decisions and trade-offs

  ---------------------------------------------------------------------------
  Decision                Rationale               Trade-off
  ----------------------- ----------------------- ---------------------------
  React + Vite SPA        Familiar, fast          SEO may need prerendering
                          development, easy PWA   
                          integration             

  Express REST API        Explicit backend        More code than a
                          boundary and simple     backend-as-a-service-only
                          integration             design

  Supabase PostgreSQL     Relational content      Requires careful
                          model, managed          environment and
                          database, Auth, Storage access-policy management

  Prisma                  Typed database access   Connection pooling and
                          and migrations          migration configuration
                                                  require care

  TanStack Query          Strong server-state     Adds a library and
                          lifecycle               query-key discipline

  Zustand                 Lightweight global UI   Must be kept small to avoid
                          state                   duplicated state

  Monorepo                Shared contracts and    Requires workspace and CI
                          centralized             configuration
                          documentation           

  Local demo fixtures     Safe, fast,             Does not prove live
                          deterministic           integration with the
                          demonstrations          original system
  ---------------------------------------------------------------------------

------------------------------------------------------------------------

## 20. Definition of done

The initial production release is complete when:

-   The public pages work at supported mobile and desktop sizes.
-   All approved project entries are represented with accurate status
    and contribution descriptions.
-   Project detail pages load from the API.
-   Contact submissions are validated and stored successfully.
-   Admin authentication and server-side authorization work.
-   An administrator can manage projects, experience, skills, education,
    and media.
-   The PWA can be installed where supported.
-   Previously cached public pages and assets remain usable offline.
-   Private API responses are not placed in public service-worker
    caches.
-   Critical visitor and admin journeys pass end-to-end tests.
-   Production secrets are configured outside source control.
-   Health checks and deployment monitoring are operational.
-   Accessibility, performance, and security have been reviewed.

------------------------------------------------------------------------

## 21. Related documents

-   `database-schema.md` --- relational model, constraints, indexes, and
    Prisma implementation.
-   `api-specification.md` --- detailed endpoint contracts.
-   `frontend-architecture.md` --- component and feature implementation
    details.
-   `security-architecture.md` --- authentication, authorization, and
    security controls.
-   `implementation-roadmap.md` --- phased delivery plan.
-   `tasks.md` --- small, testable engineering tasks.
