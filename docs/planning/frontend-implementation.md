

# Personal Portfolio Website — Frontend Implementation

**Document:** `frontend-implementation.md`  
**Status:** Proposed implementation specification  
**Version:** 1.0  
**Frontend:** React, TypeScript, Vite  
**Application type:** Responsive web application and Progressive Web App (PWA)

---

## 1. Purpose

This document defines how to implement the frontend of the personal portfolio platform.

The frontend serves two audiences:

1. **Public visitors:** Recruiters, employers, collaborators, clients and other visitors exploring the portfolio.
2. **Administrator:** The portfolio owner, who manages profile information, projects, professional experience, skills, education, certifications, media and contact submissions.

The frontend must consume the Express REST API rather than accessing application database tables directly.

### 1.1 Main objectives

- Present a professional, responsive portfolio.
- Communicate technical experience and project contributions clearly.
- Allow visitors to explore detailed project case studies.
- Provide interactive demonstrations where safe and technically feasible.
- Provide a reliable contact form.
- Provide a protected administrative dashboard.
- Support installation as a PWA.
- Make selected public content available offline.
- Maintain accessibility, performance, maintainability and security.

### 1.2 Out of scope

The frontend must not:

- Implement business rules that belong to the backend.
- Connect directly to PostgreSQL.
- Use the Supabase service-role key.
- Perform privileged database operations directly from the browser.
- Store administrator authorization rules exclusively in frontend code.
- Present simulated project data as live production data.
- Claim that an offline contact submission has been delivered.

---

## 2. Technology stack

| Technology | Responsibility |
|---|---|
| React | UI component framework |
| TypeScript | Static typing |
| Vite | Development server and build tooling |
| React Router | Client-side routing |
| Tailwind CSS | Responsive styling and design tokens |
| shadcn/ui | Accessible UI primitives |
| TanStack Query | API fetching, caching and mutations |
| Zustand | Minimal global client-side state |
| React Hook Form | Form state management |
| Zod | Runtime form validation |
| Framer Motion | Restrained UI transitions |
| Lucide React | Icons |
| vite-plugin-pwa / Workbox | PWA and service-worker support |
| Vitest | Unit tests |
| React Testing Library | Component tests |
| Playwright | End-to-end tests |

Use the versions compatible with the repository's existing package manager and workspace configuration. Avoid introducing alternative libraries for the same responsibility without a clear reason.

---

## 3. Application architecture

The frontend follows a feature-oriented architecture.

### 3.1 Architectural rules

1. API responses are the source of truth for published portfolio content.
2. TanStack Query owns remote/server state.
3. React component state owns temporary local interaction state.
4. Zustand is reserved for genuinely global client-side state.
5. React Hook Form and Zod manage form state and validation.
6. URL query parameters own shareable filters, search terms and pagination state where appropriate.
7. Demo state is isolated from the portfolio content API.
8. Protected admin routes require a valid session, but the backend remains responsible for authorization.
9. Public routes must remain usable without an administrator session.
10. Offline behavior must not imply that unsupported operations succeeded.

### 3.2 High-level data flow

```mermaid
flowchart TD
    Visitor[Public visitor]
    Admin[Administrator]
    Router[React Router]
    Pages[Page components]
    Features[Feature modules]
    Query[TanStack Query]
    API[API client]
    Backend[Express REST API]
    Supabase[Supabase Auth]

    Visitor --> Router
    Admin --> Router
    Router --> Pages
    Pages --> Features
    Features --> Query
    Query --> API
    API --> Backend
    Admin --> Supabase
    Supabase -->|Session token| API
```

The frontend does not communicate directly with the database.

---

## 4. Application routes

### 4.1 Public routes

| Route | Page | Purpose |
|---|---|---|
| `/` | Home | Introduction, featured projects, skills and contact call-to-action |
| `/about` | About | Professional profile, biography and background |
| `/projects` | Projects | Searchable and filterable project catalogue |
| `/projects/:slug` | Project Details | Project overview and case study |
| `/experience` | Experience | Employment and internship history |
| `/skills` | Skills | Technical skills grouped by category |
| `/education` | Education | Academic background |
| `/certifications` | Certifications | Professional training and certifications |
| `/contact` | Contact | Contact form and professional links |
| `*` | Not Found | Friendly 404 page |

The public navigation should remain simple. If the design uses a single-page homepage with anchored sections, the dedicated routes should still be available for direct navigation and sharing.

### 4.2 Administrative routes

| Route | Page | Purpose |
|---|---|---|
| `/admin/login` | Login | Administrator sign-in |
| `/admin` | Dashboard | Overview of content and messages |
| `/admin/profile` | Profile Management | Edit public profile |
| `/admin/projects` | Projects Management | List and manage projects |
| `/admin/projects/new` | Create Project | Add a project |
| `/admin/projects/:id` | Edit Project | Edit project details |
| `/admin/skills` | Skills Management | Manage skills |
| `/admin/experience` | Experience Management | Manage employment records |
| `/admin/education` | Education Management | Manage education records |
| `/admin/certifications` | Certifications Management | Manage certifications |
| `/admin/messages` | Contact Inbox | Review and update contact submissions |
| `/admin/settings` | Settings | Manage supported site settings |

All `/admin/*` routes except `/admin/login` must be protected by the frontend authentication flow.

A frontend route guard is a navigation convenience, not a security boundary. Every administrative API request must still be authorized by the backend.

---

## 5. Suggested frontend directory structure

```text
apps/web/
├── public/
│   ├── favicon.svg
│   ├── icons/
│   ├── images/
│   ├── manifest.webmanifest
│   └── robots.txt
│
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── router.tsx
│   │   ├── providers.tsx
│   │   └── query-client.ts
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   │   ├── PublicLayout.tsx
│   │   │   ├── AdminLayout.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── PublicNavigation.tsx
│   │   │   └── AdminSidebar.tsx
│   │   └── shared/
│   │       ├── PageHeader.tsx
│   │       ├── LoadingState.tsx
│   │       ├── ErrorState.tsx
│   │       ├── EmptyState.tsx
│   │       ├── ConfirmDialog.tsx
│   │       ├── SeoHead.tsx
│   │       └── OfflineIndicator.tsx
│   │
│   ├── features/
│   │   ├── home/
│   │   ├── profile/
│   │   ├── projects/
│   │   ├── experience/
│   │   ├── skills/
│   │   ├── education/
│   │   ├── certifications/
│   │   ├── contact/
│   │   ├── auth/
│   │   ├── admin/
│   │   └── demos/
│   │       ├── autodoc/
│   │       ├── regipay/
│   │       ├── ksji-connect/
│   │       ├── foresight/
│   │       ├── network-monitoring/
│   │       └── enterprise-solutions/
│   │
│   ├── hooks/
│   ├── lib/
│   │   ├── api-client.ts
│   │   ├── api-error.ts
│   │   ├── query-keys.ts
│   │   ├── formatters.ts
│   │   └── utils.ts
│   │
│   ├── store/
│   │   ├── ui.store.ts
│   │   ├── theme.store.ts
│   │   └── demo.store.ts
│   │
│   ├── types/
│   ├── styles/
│   │   ├── globals.css
│   │   └── theme.css
│   │
│   ├── config/
│   │   ├── site.ts
│   │   └── navigation.ts
│   │
│   └── main.tsx
│
├── .env.example
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### 5.1 Feature module structure

Each feature should keep its components, API functions, hooks and types close together.

Example:

```text
features/projects/
├── api/
│   └── projects.api.ts
├── components/
│   ├── ProjectCard.tsx
│   ├── ProjectGrid.tsx
│   ├── ProjectFilters.tsx
│   ├── ProjectSearch.tsx
│   └── ProjectGallery.tsx
├── hooks/
│   ├── useProjects.ts
│   └── useProject.ts
├── pages/
│   ├── ProjectsPage.tsx
│   └── ProjectDetailsPage.tsx
├── types/
│   └── projects.types.ts
└── index.ts
```

Keep components focused. A page should compose smaller components rather than containing the entire feature implementation.

---

## 6. Layout and design system

### 6.1 Public layout

The public layout should contain:

- Responsive header.
- Brand/name area.
- Primary navigation.
- Mobile navigation menu.
- Main page content.
- Footer.
- Optional back-to-top control.
- Consistent page-width container.

### 6.2 Admin layout

The admin layout should contain:

- Sidebar navigation on larger screens.
- Collapsible navigation on smaller screens.
- Page title and breadcrumb.
- Main content area.
- Administrator account menu.
- Sign-out action.
- Feedback notifications.
- Loading and error states.

### 6.3 Visual design direction

Use a clean, modern technical portfolio style.

Recommended characteristics:

- Strong typographic hierarchy.
- Generous spacing.
- Consistent content widths.
- Clear contrast between primary and secondary actions.
- Neutral backgrounds with one restrained accent color.
- Consistent card, border and radius styles.
- Minimal decorative effects.
- Subtle transitions rather than excessive animation.
- Consistent icon sizing.

The visual system should communicate technical competence and professionalism rather than resemble a generic dashboard template.

### 6.4 Responsive breakpoints

Use the project's Tailwind breakpoints consistently.

| Layout | Expected behavior |
|---|---|
| Mobile | Single-column layout, compact navigation, stacked cards |
| Tablet | Two-column layouts where useful |
| Desktop | Wider content area, multi-column project grids |
| Large desktop | Controlled maximum content width |

Do not simply shrink desktop layouts. Reorganize content to remain readable and usable on narrow screens.

---

## 7. Public page implementation

### 7.1 Home page

Suggested sections:

1. Hero / introduction.
2. Short professional summary.
3. Featured projects.
4. Technical skills overview.
5. Experience summary.
6. Education or qualifications summary.
7. Contact call-to-action.

The homepage should not attempt to display every record. It should guide visitors toward relevant details.

### 7.2 About page

Display:

- Professional biography.
- Education summary.
- Technical interests.
- Career direction.
- Professional links.
- Resume download link, if a current approved resume is available.

### 7.3 Projects page

Required behavior:

- Fetch projects from the public API.
- Display project cards.
- Support category filtering.
- Support keyword search.
- Support featured-project filtering if provided by the API.
- Preserve useful filters in the URL.
- Display pagination or a load-more control when the API returns paginated results.
- Display a meaningful empty state.
- Handle API failures without breaking the page.

A project card should normally show:

- Thumbnail.
- Project title.
- Short tagline.
- Category.
- A small set of technologies.
- Project status or type where relevant.
- Link to the project detail page.

Do not show every project field on a card.

### 7.4 Project detail page

Suggested sections:

1. Project title and tagline.
2. Project image or visual preview.
3. Project overview.
4. Problem statement.
5. Proposed or implemented solution.
6. My role and contribution.
7. Features.
8. Technology stack.
9. Screenshots or media gallery.
10. Demo section, if available.
11. Repository or live project links, if public.
12. Related projects.

Only render sections for which content exists.

The page must distinguish between:

- Completed implementation.
- Prototype.
- Academic or team project.
- Concept.
- Simulation.
- Professional case study.

### 7.5 Experience page

Display experience records in reverse chronological order unless the API provides a deliberate display order.

Each entry may contain:

- Organization.
- Role.
- Employment type.
- Location.
- Start and end dates.
- Current role indicator.
- Description.
- Achievements.
- Technologies.
- Organization link or logo where available.

### 7.6 Skills page

Group skills by category.

Do not rely exclusively on percentage bars to communicate skill level. Use labels or simple visual indicators where proficiency information is available.

Avoid implying that a skill was used in a specific project unless the project record confirms it.

### 7.7 Education and certifications

Use consistent timeline or card components.

For certifications, display:

- Certification name.
- Issuing organization.
- Issue date.
- Expiry date where relevant.
- Credential link where available.

### 7.8 Contact page

The contact form should include:

- Name.
- Email.
- Subject.
- Message.
- Submit button.
- Validation messages.
- Submission progress state.
- Success confirmation.
- Error feedback.

The browser should submit the form to `POST /api/v1/contact`.

Do not show a success message until the API confirms successful submission.

---

## 8. API integration

### 8.1 API base URL

Use an environment variable:

```env
VITE_API_BASE_URL=http://localhost:3000/api/v1
```

Production and staging environments must supply their own values.

Only public configuration belongs in `VITE_` variables. Never place database credentials, service-role keys or private API tokens in frontend environment variables.

### 8.2 API client

Implement one reusable API client.

Responsibilities:

- Build request URLs.
- Set JSON headers where appropriate.
- Attach the administrator access token when available.
- Parse successful responses.
- Parse the standard API error envelope.
- Handle network failures.
- Handle expired sessions.
- Support file uploads.
- Avoid logging sensitive request bodies or tokens.

Example conceptual interface:

```ts
type ApiSuccess<T> = {
  success: true;
  data: T;
};

type ApiListSuccess<T> = {
  success: true;
  data: T[];
  pagination: {
    nextCursor: string | null;
    hasMore: boolean;
  };
};

type ApiFailure = {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown[];
  };
};
```

Use the actual API specification as the authoritative response contract.

### 8.3 Query key conventions

Use centralized query keys.

Example:

```ts
export const queryKeys = {
  portfolio: ["portfolio"] as const,
  profile: ["profile"] as const,
  skills: ["skills"] as const,
  experience: ["experience"] as const,
  education: ["education"] as const,
  projects: {
    all: ["projects"] as const,
    list: (filters: unknown) => ["projects", "list", filters] as const,
    detail: (slug: string) => ["projects", "detail", slug] as const,
  },
  certifications: ["certifications"] as const,
};
```

The exact key structure may evolve, but it must remain consistent.

### 8.4 Server state

Use TanStack Query for:

- Public content retrieval.
- Project search and filters.
- Pagination.
- Admin content lists.
- Admin detail retrieval.
- Create/update/delete mutations.
- Contact inbox retrieval.
- Cache invalidation after successful mutations.

Avoid copying API data into Zustand. This creates unnecessary duplicate state.

---

## 9. Authentication and authorization

### 9.1 Authentication flow

Use Supabase Auth for administrator sign-in.

Expected flow:

1. Administrator opens `/admin/login`.
2. Administrator submits credentials.
3. Supabase Auth authenticates the administrator.
4. Frontend receives an authenticated session.
5. Frontend stores the session using the supported Supabase client session mechanism.
6. API client attaches the access token to protected requests.
7. Backend verifies the token and administrator role.
8. Administrator can access authorized dashboard features.

### 9.2 Session handling

Implement:

- Session restoration on page reload.
- Loading state while checking the session.
- Sign-out.
- Expired-session handling.
- Redirect to login when authentication is missing.
- Safe handling of failed refresh or verification.

Do not assume that a user is an administrator merely because Supabase authentication succeeded.

### 9.3 Protected routes

Create a reusable protected-route component.

It should:

- Wait for session restoration.
- Redirect unauthenticated users to login.
- Preserve the intended destination where practical.
- Avoid rendering protected page content before authentication state is known.

The backend must independently authorize every protected operation.

---

## 10. Admin dashboard

### 10.1 Dashboard overview

Display useful administrative summaries:

- Number of projects.
- Number of skills.
- Number of experience records.
- Number of unread or new contact submissions, if supported.
- Recently updated content, if available.

Avoid unnecessary charts or metrics that the API cannot support reliably.

### 10.2 Content management

Provide CRUD interfaces for:

- Profile.
- Projects.
- Skills.
- Experience.
- Education.
- Certifications.
- Project media.
- Project demos.

Each form should:

- Load existing values when editing.
- Validate inputs.
- Display field-level errors.
- Prevent accidental duplicate submissions.
- Show saving state.
- Show success or failure feedback.
- Refresh relevant TanStack Query caches after successful mutations.

### 10.3 Project editor

Organize project editing into logical sections:

- Basic information.
- Case-study content.
- Project classification and status.
- Technologies.
- Media.
- Demo configuration.
- External links.
- Display order and featured status.

Do not require the administrator to fill optional fields that are not relevant to a particular project.

### 10.4 Contact inbox

The inbox should support:

- Listing submissions.
- Viewing a complete message.
- Updating supported message status values.
- Sorting and pagination.
- Clear indication of unread/new messages where supported.

Never expose the contact inbox through public routes.

---

## 11. Interactive project demonstrations

### 11.1 General principles

Interactive demos should be isolated feature modules and loaded only when needed.

Each demo must:

- Explain what is being demonstrated.
- Clearly identify simulated data.
- Provide a reset action where state changes.
- Avoid real-world side effects.
- Work independently of the portfolio administration system.
- Be responsive.
- Have a fallback explanation or screenshots if the interactive version cannot load.

### 11.2 Initial demo modules

| Demo | Demonstration approach |
|---|---|
| AutoDoc | Simulated vehicle dashboard, diagnostic scan and sample fault codes |
| RegiPay | Event registration and simulated payment workflow |
| KSJI Connect | Member communication automation workflow |
| ForeSight | Sample business ledger and AI-generated analytical response using synthetic data |
| Network Monitoring | Synthetic network topology, device states and simulated alerts |
| Enterprise IT Solutions | Selectable architecture components and explanatory content |

### 11.3 Demo safety

- Never initiate real Paystack transactions.
- Never connect to a real vehicle or issue vehicle-control commands.
- Never send SMS messages to real phone numbers.
- Never display actual customer or employer network information.
- Never use real business financial data.
- Do not present simulated outputs as verified production results.
- Do not embed secret credentials in demo configuration.
- Do not load every demo on the homepage.

Use local fixtures for initial demos. A demo should not depend on a production account or external service merely to render.

---

## 12. Forms and validation

Use React Hook Form with Zod.

Create reusable validation schemas where they are shared between features.

Validation should cover:

- Required fields.
- Maximum lengths.
- Valid email format.
- Date ranges.
- URL format.
- Numeric bounds.
- Required project relationships.

Frontend validation improves user experience but does not replace backend validation.

For contact submissions, the backend remains responsible for rate limiting and spam controls.

---

## 13. Loading, errors and empty states

Every API-driven page must account for:

1. Initial loading.
2. Successful response.
3. Empty response.
4. API error.
5. Network unavailable.
6. Stale cached content.
7. Authentication required, where applicable.

Use reusable components rather than creating inconsistent states in each page.

For stale public content, it is acceptable to display a clear offline or stale-data indicator.

Never display an empty project catalogue as though it were a successful result when the request actually failed.

---

## 14. PWA and offline behavior

### 14.1 PWA capabilities

Implement:

- Web app manifest.
- App icons.
- Theme color.
- Installability.
- Service worker.
- Application shell caching.
- Selected public asset caching.
- Selected public GET response caching.

### 14.2 Cache policy

Cache only eligible public resources.

Do not cache:

- Administrator API responses.
- Contact inbox data.
- Authentication responses.
- Private media.
- Access tokens.
- Sensitive form submissions.

### 14.3 Offline behavior

When offline:

- Previously cached public pages may remain accessible.
- Cached public content may be shown with a stale-data indication.
- Contact submissions should be disabled or clearly marked as unavailable.
- Admin mutations must not be represented as successful.
- Demo modules may remain usable if their assets and fixtures are locally available.

Do not implement background write synchronization until a reliable queue, retry policy and duplicate-submission protection are designed.

---

## 15. Accessibility

Target WCAG 2.2 AA practices.

Requirements include:

- Semantic HTML.
- Keyboard navigation.
- Visible focus indicators.
- Accessible form labels.
- Useful error messages.
- Adequate color contrast.
- Meaningful alternative text for images.
- Accessible dialogs and menus.
- Reduced-motion support.
- Screen-reader-friendly status updates.

Do not communicate status using color alone.

---

## 16. SEO and metadata

Provide route-specific metadata:

- Page title.
- Description.
- Canonical URL.
- Open Graph title and description.
- Social sharing image.
- Appropriate structured data where useful.

Project detail pages should have distinct metadata derived from their project content.

Generate or maintain:

- `robots.txt`.
- Sitemap.
- Favicon and social preview assets.

A standard Vite single-page application does not guarantee that all route content is rendered for search engines. Evaluate prerendering or static generation for public pages if SEO is a major requirement.

---

## 17. Performance

Implementation requirements:

- Lazy-load route components.
- Lazy-load demo modules.
- Optimize images.
- Use responsive image sizes.
- Specify image dimensions.
- Avoid unnecessary re-renders.
- Avoid unnecessary global state.
- Minimize font variants.
- Use pagination for large administrative lists.
- Avoid loading project galleries before they are needed.
- Keep homepage requests limited to the data required for the homepage.

Use Lighthouse to review performance and accessibility before production release.

---

## 18. Testing strategy

| Test layer | Tool | Coverage |
|---|---|---|
| Unit | Vitest | Utilities, hooks and formatting |
| Component | React Testing Library | Rendering, forms and interactions |
| Integration | Vitest / Testing Library | Feature-level data and state flows |
| End-to-end | Playwright | Public and admin journeys |
| PWA | Browser tests / Lighthouse | Installation and offline behavior |

### 18.1 Essential test cases

Public:

- Homepage loads.
- Navigation works on mobile and desktop.
- Project list loads.
- Project filters work.
- Project detail loads by slug.
- Unknown project slug displays a not-found state.
- Contact form validates input.
- Successful contact submission displays confirmation.
- Failed contact submission displays an error.

Admin:

- Unauthenticated visitor cannot access admin pages.
- Administrator can sign in.
- Session is restored after reload.
- Administrator can create and update a project.
- Administrator can upload project media.
- Administrator can update supported content.
- Administrator can view and update contact submission status.
- Expired sessions are handled safely.

Demos:

- Demo loads independently.
- Simulated data is clearly labelled.
- Reset action restores initial state.
- No real external side effects occur.

PWA:

- App can be installed where supported.
- Public cached pages remain accessible offline.
- Private responses are not cached.
- Offline contact submission is not falsely reported as successful.

---

## 19. Environment configuration

Example `.env.example`:

```env
VITE_API_BASE_URL=http://localhost:3000/api/v1
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_APP_NAME=
VITE_APP_URL=http://localhost:5173
```

These values are examples of public frontend configuration.

Never add:

- Supabase service-role key.
- Database connection string.
- Database password.
- Private email credentials.
- Private payment credentials.
- Backend-only API secrets.

---

## 20. Implementation sequence

Implement the frontend in small, independently testable increments.

### Phase 1 — Frontend foundation

1. Bootstrap React, TypeScript and Vite.
2. Configure Tailwind CSS.
3. Configure path aliases.
4. Configure React Router.
5. Create the application provider structure.
6. Create the shared UI primitives.
7. Create public and admin layouts.

### Phase 2 — API integration

1. Create API client.
2. Define API response types.
3. Configure TanStack Query.
4. Create query key conventions.
5. Implement public profile API integration.
6. Implement project API integration.
7. Implement remaining public content API integrations.

### Phase 3 — Public portfolio

1. Implement header and navigation.
2. Implement homepage.
3. Implement About page.
4. Implement project catalogue.
5. Implement project detail page.
6. Implement experience page.
7. Implement skills page.
8. Implement education and certifications.
9. Implement contact page.

### Phase 4 — Administrator experience

1. Integrate Supabase Auth.
2. Implement session restoration.
3. Implement protected routes.
4. Implement admin layout.
5. Implement dashboard.
6. Implement profile editor.
7. Implement project management.
8. Implement remaining content management.
9. Implement media management.
10. Implement contact inbox.

### Phase 5 — Demonstrations

1. Create shared demo shell.
2. Implement AutoDoc demo.
3. Implement RegiPay demo.
4. Implement KSJI Connect demo.
5. Implement ForeSight demo.
6. Implement network monitoring demo.
7. Implement enterprise solutions viewer.

### Phase 6 — Quality and release

1. Add component tests.
2. Add end-to-end tests.
3. Add PWA support.
4. Add offline behavior.
5. Add SEO metadata.
6. Review accessibility.
7. Optimize performance.
8. Verify production configuration.
9. Deploy and perform smoke tests.

---

## 21. Definition of done

The frontend is ready for initial production release when:

- All approved public pages work on mobile and desktop.
- Public content is loaded through the REST API.
- Project filtering, search and detail pages work.
- Contact submissions are validated and confirmed by the API.
- Administrator authentication and protected navigation work.
- Administrative content management works for the supported resources.
- Project media can be managed through the backend.
- Demos are isolated, safe and clearly labelled.
- PWA installation works where supported.
- Eligible public content can be accessed offline.
- Private responses are not stored in public caches.
- Critical tests pass.
- Accessibility and performance have been reviewed.
- No secrets are exposed in the frontend bundle.

---

## 22. Related documents

- `system-architecture.md`
- `database-schema.md`
- `api-specification.md`
- `tasks.md`
- `project-content.md`

