# Personal Portfolio Website — API Specification

**Document:** `api-specification.md`  
**Status:** Proposed API contract  
**Version:** 1.0  
**Backend:** Node.js + Express + TypeScript  
**Database:** Supabase PostgreSQL  
**ORM:** Prisma  
**Authentication:** Supabase Auth  
**API style:** REST / JSON  
**Base path:** `/api/v1`

---

## Resolved contract decisions (2026-12-18)

Where `database-schema.md`, `api-specification.md` and `tasks.md` disagreed, the owner approved the following. These override conflicting text elsewhere in the architecture documents.

| Topic | Decision |
|---|---|
| `ProjectStatus` enum | `CONCEPT`, `IN_PROGRESS`, `PROTOTYPE`, `COMPLETED`, `MAINTENANCE`, `ARCHIVED` |
| `Project.projectType` | Added. `ProjectType` enum: `PERSONAL`, `ACADEMIC`, `PROFESSIONAL`, `CLIENT`, `EXPERIMENTAL` |
| `Project.contribution` | Added (nullable text). Required before publishing |
| Project column names | `overview` (was `description`) and `repositoryUrl` (was `githubUrl`), matching the API |
| `ContactMessageStatus` enum | `UNREAD`, `READ`, `REPLIED`, `ARCHIVED`, `SPAM`; default `UNREAD` |
| `ProficiencyLevel` enum | `LEARNING`, `WORKING_KNOWLEDGE`, `PROJECT_EXPERIENCE`, `HANDS_ON_EXPERIENCE` (API example value `PRACTICAL` is not used) |
| `DemoType` enum | `INTERACTIVE`, `VIDEO`, `SCREENSHOTS`, `NONE` (API example value `LOCAL_SIMULATION` is not used) |
| Public endpoint paths | As in `api-specification.md` (`/experience`, `/contact-messages`), not `system-architecture.md` |
| Error response shape | `{ success: false, error: { code, message, details?, requestId } }` per `api-specification.md` |
| Media storage | One public-read Supabase Storage bucket `portfolio-media` (as in §15.2), not the split buckets suggested in `system-architecture.md` §10. Writes only through the backend (service role); 5 MB default limit; JPEG, PNG, WebP and PDF |

---

## 1. Purpose

This document defines the REST API contract for the personal portfolio website.

The API acts as the trusted application layer between the React PWA and the database. It provides endpoints for retrieving public portfolio content, submitting contact messages, and managing content through a protected administrator dashboard.

The API supports:

- Public professional profile retrieval.
- Project catalogue and project case studies.
- Professional experience and education.
- Skills and technology catalogues.
- Contact form submissions.
- Administrator authentication verification.
- Protected content management.
- Media asset management.
- Health and readiness checks.

### 1.1 Architecture rules

1. The frontend communicates with the backend through HTTP APIs.
2. The backend is responsible for authorization and business rules.
3. Prisma is the primary database access layer.
4. Supabase Auth provides administrator identity.
5. Public endpoints return published content only.
6. Administrative endpoints require a valid authenticated administrator.
7. Request bodies, query parameters, and route parameters must be validated.
8. API responses use consistent JSON structures.
9. The API must never expose database credentials or Supabase service-role keys.
10. The API must not expose confidential employer, customer, or personal information.

---

## 2. API conventions

### 2.1 Base URL

Development:

```text
http://localhost:3000/api/v1
```

Production:

```text
https://api.example.com/api/v1
```

The production hostname is a deployment configuration value, not a hardcoded application dependency.

### 2.2 HTTP methods

| Method | Purpose |
|---|---|
| GET | Retrieve a resource or collection |
| POST | Create a resource or submit an action |
| PATCH | Partially update a resource |
| PUT | Replace a resource when full replacement is intended |
| DELETE | Delete or archive a resource |

Use `PATCH` for normal administrative edits. Avoid `PUT` unless the client is intentionally replacing the complete resource representation.

### 2.3 Resource identifiers

Application resources use UUID identifiers.

Public project URLs use slugs:

```text
/projects/autodoc-diagnostics-interface
```

Administrative operations use resource IDs:

```text
/api/v1/admin/projects/550e8400-e29b-41d4-a716-446655440000
```

### 2.4 Content types

Requests with JSON bodies must include:

```http
Content-Type: application/json
```

Successful JSON responses use:

```http
Content-Type: application/json; charset=utf-8
```

File uploads use `multipart/form-data`.

### 2.5 Pagination

Collection endpoints that can return many records support cursor-based pagination.

Query parameters:

| Parameter | Type | Default | Description |
|---|---|---:|---|
| `limit` | integer | 20 | Number of records to return |
| `cursor` | string | none | Cursor returned by the previous request |

Rules:

- Minimum limit: 1.
- Maximum limit: 100.
- Invalid limits return `400 Bad Request`.
- A cursor must be validated before use.
- Results must use a deterministic ordering.
- The next cursor is `null` when no further records exist.

Example:

```http
GET /api/v1/projects?limit=10
```

Response:

```json
{
  "success": true,
  "data": {
    "items": [],
    "nextCursor": null
  }
}
```

The first implementation may use offset pagination only if the database layer has not yet adopted cursor pagination. If so, the API contract must be updated consistently before frontend integration. Do not mix pagination strategies within the same endpoint.

### 2.6 Filtering and sorting

Collection endpoints may support documented filters.

Examples:

```http
GET /api/v1/projects?category=software
GET /api/v1/projects?featured=true
GET /api/v1/projects?status=completed
GET /api/v1/experience?type=employment
```

Only explicitly supported query parameters should be accepted. Do not pass arbitrary query parameters directly into Prisma queries.

### 2.7 Slugs

Slugs must:

- Be URL-safe.
- Be unique within their resource type.
- Use lowercase letters, numbers, and hyphens.
- Remain stable after publication unless an administrator explicitly changes them.
- Return `404` when no published resource matches the requested slug.

---

## 3. Standard response format

### 3.1 Successful response

Single resource:

```json
{
  "success": true,
  "data": {
    "id": "resource-uuid",
    "title": "Example resource"
  }
}
```

Collection:

```json
{
  "success": true,
  "data": {
    "items": [],
    "nextCursor": null
  }
}
```

### 3.2 Error response

All API errors should use a consistent structure:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request contains invalid fields.",
    "details": [
      {
        "field": "email",
        "message": "A valid email address is required."
      }
    ],
    "requestId": "request-id"
  }
}
```

`details` may be omitted when there are no field-level errors.

`requestId` should identify the request in server logs. It must not contain sensitive information.

### 3.3 HTTP status codes

| Status | Meaning | Example |
|---|---|---|
| 200 | OK | Resource retrieved or updated |
| 201 | Created | New project created |
| 202 | Accepted | Optional asynchronous operation accepted |
| 204 | No Content | Resource deleted successfully |
| 400 | Bad Request | Invalid query parameter |
| 401 | Unauthorized | Missing or invalid token |
| 403 | Forbidden | Authenticated user lacks admin permission |
| 404 | Not Found | Resource does not exist or is not public |
| 409 | Conflict | Duplicate slug |
| 413 | Payload Too Large | Upload exceeds configured limit |
| 415 | Unsupported Media Type | Invalid upload type |
| 422 | Unprocessable Entity | Valid JSON but invalid business state |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Unexpected application error |
| 503 | Service Unavailable | Required dependency unavailable |

---

## 4. Authentication and authorization

### 4.1 Authentication provider

Supabase Auth manages administrator authentication.

The React application obtains an access token through the Supabase client. Protected API requests include the token:

```http
Authorization: Bearer <supabase-access-token>
```

The backend verifies the token using a trusted Supabase authentication mechanism.

The backend must not trust a user ID, email address, or role supplied in the request body.

### 4.2 Authorization model

| User type | Permissions |
|---|---|
| Public visitor | Read published content and submit contact messages |
| Authenticated non-admin | No administrative content access |
| Administrator | Manage portfolio content and review contact messages |

The first version supports one administrator role. The design should allow additional roles later without rewriting the authentication layer.

### 4.3 Admin authorization flow

1. Receive the HTTP request.
2. Extract the bearer token.
3. Verify the token with Supabase Auth.
4. Retrieve the authenticated user's identity.
5. Look up the user's `AdminProfile` record.
6. Verify that the administrator is active.
7. Attach the authenticated administrator to the request context.
8. Continue to the controller.
9. Reject unauthorized requests before executing protected operations.

### 4.4 Security requirements

- Never expose the Supabase service-role key to the frontend.
- Never store passwords in the portfolio database.
- Never trust frontend-only route protection.
- Verify administrator permissions on every protected request.
- Rate-limit authentication-related and public submission endpoints.
- Avoid returning stack traces or database errors to clients.
- Do not log bearer tokens, passwords, or message contents unnecessarily.
- Use HTTPS in production.

---

## 5. Endpoint overview

### 5.1 Public endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Liveness check |
| GET | `/health/ready` | Dependency readiness check |
| GET | `/profile` | Retrieve public profile |
| GET | `/projects` | Retrieve published projects |
| GET | `/projects/featured` | Retrieve featured projects |
| GET | `/projects/:slug` | Retrieve one published project |
| GET | `/project-categories` | Retrieve project categories |
| GET | `/technologies` | Retrieve technology catalogue |
| GET | `/experience` | Retrieve professional experience |
| GET | `/education` | Retrieve education records |
| GET | `/skill-categories` | Retrieve skill categories and skills |
| GET | `/skills` | Retrieve skills |
| GET | `/contact-info` | Retrieve public contact information |
| POST | `/contact-messages` | Submit a contact message |

### 5.2 Administrative endpoints

All administrative endpoints require a valid administrator token.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/admin/me` | Retrieve current administrator |
| GET | `/admin/dashboard` | Retrieve dashboard summary |
| GET | `/admin/profile` | Retrieve editable profile |
| PATCH | `/admin/profile` | Update profile |
| POST | `/admin/projects` | Create project |
| GET | `/admin/projects` | Retrieve all projects |
| GET | `/admin/projects/:id` | Retrieve project by ID |
| PATCH | `/admin/projects/:id` | Update project |
| DELETE | `/admin/projects/:id` | Delete project |
| POST | `/admin/projects/:id/publish` | Publish project |
| POST | `/admin/projects/:id/unpublish` | Unpublish project |
| POST | `/admin/projects/:id/archive` | Archive project |
| GET | `/admin/experience` | Retrieve all experience records |
| POST | `/admin/experience` | Create experience |
| PATCH | `/admin/experience/:id` | Update experience |
| DELETE | `/admin/experience/:id` | Delete experience |
| GET | `/admin/education` | Retrieve all education records |
| POST | `/admin/education` | Create education |
| PATCH | `/admin/education/:id` | Update education |
| DELETE | `/admin/education/:id` | Delete education |
| GET | `/admin/skills` | Retrieve all skills |
| POST | `/admin/skills` | Create skill |
| PATCH | `/admin/skills/:id` | Update skill |
| DELETE | `/admin/skills/:id` | Delete skill |
| GET | `/admin/technologies` | Retrieve all technologies |
| POST | `/admin/technologies` | Create technology |
| PATCH | `/admin/technologies/:id` | Update technology |
| DELETE | `/admin/technologies/:id` | Delete technology |
| GET | `/admin/contact-messages` | Retrieve submitted messages |
| GET | `/admin/contact-messages/:id` | Retrieve one message |
| PATCH | `/admin/contact-messages/:id` | Update message status |
| DELETE | `/admin/contact-messages/:id` | Delete message |
| POST | `/admin/media` | Upload media |
| GET | `/admin/media` | Retrieve media assets |
| DELETE | `/admin/media/:id` | Delete media asset |

The endpoint list is the target API contract. Implement endpoints incrementally; do not create placeholder endpoints that return misleading success responses.

---

## 6. Health endpoints

### 6.1 Liveness

```http
GET /api/v1/health
```

Purpose:

- Confirm that the Node.js process is running.
- Avoid making database availability a condition of liveness.

Example response:

```json
{
  "success": true,
  "data": {
    "status": "ok",
    "service": "personal-portfolio-api"
  }
}
```

Expected status: `200 OK`.

### 6.2 Readiness

```http
GET /api/v1/health/ready
```

Purpose:

- Confirm that required dependencies are available.
- Check database connectivity.

Healthy response:

```json
{
  "success": true,
  "data": {
    "status": "ready",
    "dependencies": {
      "database": "up"
    }
  }
}
```

If the database is unavailable, return `503 Service Unavailable`.

Do not expose database connection strings or internal infrastructure details.

---

## 7. Public profile endpoints

### 7.1 Get profile

```http
GET /api/v1/profile
```

Returns the published professional profile.

Example:

```json
{
  "success": true,
  "data": {
    "id": "profile-uuid",
    "fullName": "Ametewee Ivan Seyram",
    "headline": "Computer Engineer | Software Developer | IT Infrastructure",
    "biography": "Professional biography goes here.",
    "location": "Ghana",
    "email": "public-contact@example.com",
    "phone": null,
    "profileImage": {
      "url": "https://example.com/profile.jpg",
      "altText": "Professional profile photograph"
    },
    "socialLinks": {
      "github": "https://github.com/example",
      "linkedin": "https://linkedin.com/in/example",
      "website": null
    }
  }
}
```

Implementation notes:

- Return only public profile fields.
- Do not expose administrator metadata.
- If no profile has been configured, return `404`.
- Public contact details must be explicitly approved for publication.

---

## 8. Project endpoints

Projects are the primary portfolio content resource.

A project may represent a software application, technical demonstration, infrastructure initiative, or professional solution case study.

### 8.1 Get published projects

```http
GET /api/v1/projects
```

Supported query parameters:

| Parameter | Type | Description |
|---|---|---|
| `limit` | integer | Page size |
| `cursor` | string | Pagination cursor |
| `category` | string | Category slug |
| `featured` | boolean | Filter featured projects |
| `status` | string | Project status |
| `technology` | string | Technology slug |
| `search` | string | Search title and summary |

Example:

```http
GET /api/v1/projects?category=software&featured=true&limit=10
```

Example response:

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "project-uuid",
        "title": "AutoDoc Diagnostics Interface",
        "slug": "autodoc-diagnostics-interface",
        "shortDescription": "A mobile automotive diagnostics application.",
        "category": {
          "name": "Software Development",
          "slug": "software"
        },
        "status": "COMPLETED",
        "featured": true,
        "coverImage": {
          "url": "https://example.com/autodoc-cover.png",
          "altText": "AutoDoc application dashboard"
        },
        "technologies": [
          {
            "name": "React Native",
            "slug": "react-native"
          },
          {
            "name": "TypeScript",
            "slug": "typescript"
          }
        ],
        "startDate": "2025-01-01",
        "endDate": "2025-09-01"
      }
    ],
    "nextCursor": null
  }
}
```

Rules:

- Only published projects are returned.
- Draft and archived projects are excluded.
- Results use a deterministic ordering.
- Search must be validated and bounded.
- The response should not expose internal administrative fields.

### 8.2 Get featured projects

```http
GET /api/v1/projects/featured
```

Returns published projects where `featured = true`.

The endpoint should use the same project summary representation as the main project catalogue.

### 8.3 Get project details

```http
GET /api/v1/projects/:slug
```

Example:

```http
GET /api/v1/projects/autodoc-diagnostics-interface
```

Example response:

```json
{
  "success": true,
  "data": {
    "id": "project-uuid",
    "title": "AutoDoc Diagnostics Interface",
    "slug": "autodoc-diagnostics-interface",
    "shortDescription": "A mobile automotive diagnostics application.",
    "overview": "Detailed project overview.",
    "problemStatement": "The problem addressed by the project.",
    "solution": "How the application addresses the problem.",
    "contribution": "The specific work completed by the portfolio owner.",
    "status": "COMPLETED",
    "projectType": "PERSONAL",
    "featured": true,
    "category": {
      "name": "Software Development",
      "slug": "software"
    },
    "technologies": [
      {
        "name": "React Native",
        "slug": "react-native",
        "category": "Frontend"
      }
    ],
    "features": [
      {
        "title": "Vehicle diagnostics",
        "description": "Supports reading and clearing diagnostic trouble codes.",
        "displayOrder": 1
      }
    ],
    "media": [
      {
        "url": "https://example.com/autodoc-screen.png",
        "altText": "Vehicle diagnostics screen",
        "caption": "Diagnostic interface"
      }
    ],
    "demo": {
      "enabled": true,
      "type": "LOCAL_SIMULATION",
      "path": "/demos/autodoc"
    },
    "repositoryUrl": null,
    "liveUrl": null,
    "startDate": "2025-01-01",
    "endDate": "2025-09-01",
    "publishedAt": "2026-01-01T10:00:00.000Z"
  }
}
```

The `demo` property is optional. A project should not advertise an interactive demo unless the demo actually exists and works.

### 8.4 Project statuses

Recommended enum:

```text
IDEA
IN_PROGRESS
PROTOTYPE
COMPLETED
MAINTENANCE
ARCHIVED
```

The database schema and API must use the same enum values.

A project being `COMPLETED` does not automatically mean it is deployed publicly.

### 8.5 Project types

Recommended enum:

```text
PERSONAL
ACADEMIC
PROFESSIONAL
CLIENT
EXPERIMENTAL
```

Use these values to distinguish personal projects from work completed during employment or academic activities.

### 8.6 Create project

```http
POST /api/v1/admin/projects
Authorization: Bearer <token>
```

Request:

```json
{
  "title": "Example Project",
  "slug": "example-project",
  "shortDescription": "A short project summary.",
  "overview": "Detailed project overview.",
  "problemStatement": "Problem addressed.",
  "solution": "Solution implemented.",
  "contribution": "My contribution.",
  "categoryId": "category-uuid",
  "status": "IN_PROGRESS",
  "projectType": "PERSONAL",
  "featured": false,
  "published": false,
  "startDate": "2026-01-01",
  "endDate": null,
  "repositoryUrl": null,
  "liveUrl": null,
  "technologyIds": []
}
```

Expected response: `201 Created`.

The API must validate the category and technology IDs before creating relationships.

### 8.7 Update project

```http
PATCH /api/v1/admin/projects/:id
Authorization: Bearer <token>
```

Only supplied fields are updated.

Example:

```json
{
  "shortDescription": "Updated project summary.",
  "featured": true
}
```

Expected response: `200 OK`.

### 8.8 Delete project

```http
DELETE /api/v1/admin/projects/:id
Authorization: Bearer <token>
```

Expected response: `204 No Content`.

Deletion must respect database foreign-key rules. If preserving historical content is important, prefer archiving instead of permanent deletion.

### 8.9 Publish and unpublish

```http
POST /api/v1/admin/projects/:id/publish
POST /api/v1/admin/projects/:id/unpublish
```

Publishing must validate required public content, including:

- Title.
- Slug.
- Short description.
- Category.
- Project status.
- Contribution or ownership description.

A project should not be published with misleading or incomplete information.

---

## 9. Project categories

### 9.1 Public list

```http
GET /api/v1/project-categories
```

Returns categories used by published projects.

### 9.2 Administrative management

Target endpoints:

```http
GET    /api/v1/admin/project-categories
POST   /api/v1/admin/project-categories
PATCH  /api/v1/admin/project-categories/:id
DELETE /api/v1/admin/project-categories/:id
```

A category cannot be deleted while projects depend on it unless the operation explicitly reassigns or removes those relationships.

---

## 10. Technologies

### 10.1 Public technology catalogue

```http
GET /api/v1/technologies
```

Optional query:

```http
GET /api/v1/technologies?projectId=<uuid>
```

Returns technologies associated with published projects or otherwise approved for public display.

### 10.2 Administrative management

```http
GET    /api/v1/admin/technologies
POST   /api/v1/admin/technologies
PATCH  /api/v1/admin/technologies/:id
DELETE /api/v1/admin/technologies/:id
```

Technology names and slugs must be unique.

---

## 11. Experience endpoints

### 11.1 Public experience list

```http
GET /api/v1/experience
```

Returns published professional experience records in reverse chronological order.

Example response:

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "experience-uuid",
        "organization": "Huawei Ghana",
        "position": "National Service Personnel",
        "employmentType": "NATIONAL_SERVICE",
        "location": "Accra, Ghana",
        "description": "Professional role description.",
        "responsibilities": [
          "Supported enterprise solution demonstrations.",
          "Assisted with technical product presentations."
        ],
        "startDate": "2025-11-01",
        "endDate": null,
        "current": true
      }
    ]
  }
}
```

### 11.2 Administrative management

```http
GET    /api/v1/admin/experience
POST   /api/v1/admin/experience
PATCH  /api/v1/admin/experience/:id
DELETE /api/v1/admin/experience/:id
```

Date rules:

- `startDate` is required.
- `endDate` may be `null` for current positions.
- `endDate` must not be earlier than `startDate`.
- The `current` flag must be consistent with `endDate`.

---

## 12. Education endpoints

### 12.1 Public education list

```http
GET /api/v1/education
```

Example response:

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "education-uuid",
        "institution": "Kwame Nkrumah University of Science and Technology",
        "qualification": "BSc. Computer Engineering",
        "grade": "First Class Honours",
        "location": "Kumasi, Ghana",
        "startDate": "2022-01-01",
        "endDate": "2025-09-01",
        "description": null
      }
    ]
  }
}
```

### 12.2 Administrative management

```http
GET    /api/v1/admin/education
POST   /api/v1/admin/education
PATCH  /api/v1/admin/education/:id
DELETE /api/v1/admin/education/:id
```

Education dates must be validated, and date-only values must be handled without unintended timezone conversion.

---

## 13. Skills endpoints

### 13.1 Get skills

```http
GET /api/v1/skills
```

### 13.2 Get skill categories

```http
GET /api/v1/skill-categories
```

Example response:

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "category-uuid",
        "name": "Networking",
        "skills": [
          {
            "id": "skill-uuid",
            "name": "VLANs",
            "proficiencyLevel": "PRACTICAL"
          },
          {
            "id": "skill-uuid-2",
            "name": "Routing and Switching",
            "proficiencyLevel": "PRACTICAL"
          }
        ]
      }
    ]
  }
}
```

### 13.3 Administrative management

```http
GET    /api/v1/admin/skills
POST   /api/v1/admin/skills
PATCH  /api/v1/admin/skills/:id
DELETE /api/v1/admin/skills/:id
```

Skill categories should be managed separately if the admin interface needs to create or reorder them.

Do not treat proficiency labels as independently verified certifications.

---

## 14. Contact message endpoints

### 14.1 Submit contact message

```http
POST /api/v1/contact-messages
```

Public endpoint.

Request:

```json
{
  "fullName": "Jane Doe",
  "email": "jane@example.com",
  "subject": "Project enquiry",
  "message": "I would like to discuss a project."
}
```

Response:

```json
{
  "success": true,
  "data": {
    "id": "message-uuid",
    "status": "RECEIVED",
    "message": "Your message has been received."
  }
}
```

Expected status: `201 Created`.

Validation:

- `fullName` is required.
- `email` must be valid.
- `subject` is required and length-limited.
- `message` is required and length-limited.
- Trim leading and trailing whitespace.
- Reject empty or whitespace-only values.
- Apply rate limiting.
- Consider a honeypot or CAPTCHA mechanism to reduce spam.

Do not return internal message status or administrative metadata beyond what is needed to confirm receipt.

### 14.2 Administrative message list

```http
GET /api/v1/admin/contact-messages
```

Optional filters:

```http
GET /api/v1/admin/contact-messages?status=UNREAD
GET /api/v1/admin/contact-messages?limit=20
```

### 14.3 Retrieve one message

```http
GET /api/v1/admin/contact-messages/:id
```

### 14.4 Update message status

```http
PATCH /api/v1/admin/contact-messages/:id
```

Request:

```json
{
  "status": "READ"
}
```

Recommended statuses:

```text
UNREAD
READ
REPLIED
ARCHIVED
```

### 14.5 Delete message

```http
DELETE /api/v1/admin/contact-messages/:id
```

Only administrators may delete messages.

---

## 15. Media management

Media files are stored in Supabase Storage. The database stores metadata and object paths.

### 15.1 Upload media

```http
POST /api/v1/admin/media
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

Form fields:

| Field | Required | Description |
|---|---|---|
| `file` | Yes | Image or approved document |
| `altText` | Depends | Alternative text for images |
| `caption` | No | Public caption |
| `projectId` | No | Associated project ID |

Initial supported types:

- JPEG.
- PNG.
- WebP.
- PDF, only for explicitly approved documents such as a public CV.

The server must validate the actual file type, not only the supplied filename or MIME header.

Set a configurable maximum upload size. A reasonable initial limit for image uploads is 5 MB.

### 15.2 Upload response

```json
{
  "success": true,
  "data": {
    "id": "media-uuid",
    "bucket": "portfolio-media",
    "objectPath": "projects/example/cover.webp",
    "url": "https://example.supabase.co/storage/v1/object/public/portfolio-media/projects/example/cover.webp",
    "altText": "Project dashboard screenshot"
  }
}
```

### 15.3 Delete media

```http
DELETE /api/v1/admin/media/:id
```

The service must:

1. Verify the media record exists.
2. Check whether it is referenced by other resources.
3. Remove the storage object according to the application's deletion policy.
4. Remove or update the database record.
5. Handle partial failure safely.

Do not leave database records pointing to deleted objects.

---

## 16. Administrator endpoints

### 16.1 Current administrator

```http
GET /api/v1/admin/me
Authorization: Bearer <token>
```

Example:

```json
{
  "success": true,
  "data": {
    "id": "admin-uuid",
    "email": "admin@example.com",
    "role": "ADMIN",
    "active": true
  }
}
```

### 16.2 Dashboard summary

```http
GET /api/v1/admin/dashboard
Authorization: Bearer <token>
```

Example:

```json
{
  "success": true,
  "data": {
    "projects": {
      "total": 12,
      "published": 8,
      "drafts": 4
    },
    "contactMessages": {
      "total": 20,
      "unread": 3
    },
    "experienceRecords": 4,
    "educationRecords": 2
  }
}
```

Dashboard counts must be calculated from database records. Do not hardcode them.

---

## 17. Error codes

Use stable application-level error codes.

| Code | Meaning |
|---|---|
| `VALIDATION_ERROR` | Request validation failed |
| `UNAUTHORIZED` | Authentication is missing or invalid |
| `FORBIDDEN` | User lacks permission |
| `NOT_FOUND` | Resource not found |
| `CONFLICT` | Unique or state conflict |
| `INVALID_CURSOR` | Pagination cursor is invalid |
| `INVALID_FILE_TYPE` | File type is not supported |
| `FILE_TOO_LARGE` | Upload exceeds the configured limit |
| `RATE_LIMIT_EXCEEDED` | Request limit exceeded |
| `DATABASE_ERROR` | Database operation failed |
| `STORAGE_ERROR` | Storage operation failed |
| `INTERNAL_ERROR` | Unexpected application error |

Never expose raw Prisma errors, SQL statements, storage credentials, or stack traces in production responses.

---

## 18. Validation requirements

Use Zod schemas for request validation.

Validation should cover:

- Required fields.
- String length.
- Email format.
- URL format.
- UUID format.
- Enum values.
- Date formats.
- Date range consistency.
- Pagination limits.
- Boolean query parameters.
- File size and file type.
- Slug format.
- Relationship IDs.

Validate at the API boundary even when the frontend already validates the same data.

Where appropriate, share validation schemas between the frontend and backend through the monorepo validation package. Server-side validation remains authoritative.

---

## 19. OpenAPI / Swagger documentation

The API should expose interactive documentation in development.

Suggested routes:

```text
/api-docs
/api-docs.json
```

Use OpenAPI 3.x.

Document:

- Endpoint paths.
- HTTP methods.
- Request parameters.
- Request body schemas.
- Response schemas.
- Authentication requirements.
- Status codes.
- Error responses.
- Pagination conventions.

Swagger documentation should be generated from or kept synchronized with the actual API implementation. It must not describe endpoints that do not exist.

Production access to API documentation should be configurable.

---

## 20. Backend module structure

Suggested structure:

```text
apps/api/src/
├── app.ts
├── server.ts
├── config/
│   ├── env.ts
│   └── cors.ts
├── common/
│   ├── errors/
│   │   ├── app-error.ts
│   │   └── error-codes.ts
│   ├── middleware/
│   │   ├── authenticate.ts
│   │   ├── authorize-admin.ts
│   │   ├── error-handler.ts
│   │   ├── not-found.ts
│   │   ├── rate-limit.ts
│   │   └── request-id.ts
│   ├── pagination/
│   │   └── cursor.ts
│   ├── responses/
│   │   └── api-response.ts
│   └── validation/
│       └── validate-request.ts
├── integrations/
│   ├── supabase/
│   │   ├── auth.client.ts
│   │   └── storage.client.ts
│   └── prisma/
│       └── prisma.client.ts
├── modules/
│   ├── health/
│   ├── profile/
│   ├── projects/
│   ├── project-categories/
│   ├── technologies/
│   ├── experience/
│   ├── education/
│   ├── skills/
│   ├── contact-messages/
│   ├── media/
│   └── admin/
└── docs/
    └── openapi.ts
```

A feature module should generally contain:

```text
projects/
├── projects.routes.ts
├── projects.controller.ts
├── projects.service.ts
├── projects.repository.ts
├── projects.schema.ts
├── projects.mapper.ts
└── projects.test.ts
```

Responsibilities:

| Layer | Responsibility |
|---|---|
| Routes | Declare URL paths and middleware |
| Controller | Translate HTTP requests into service calls |
| Service | Enforce application and business rules |
| Repository | Perform Prisma database operations |
| Schema | Validate incoming data |
| Mapper | Convert database records into API response objects |
| Tests | Verify module behavior |

Do not place database queries directly inside route handlers.

---

## 21. API testing strategy

Use automated tests at multiple levels.

### Unit tests

Test:

- Validation schemas.
- Pagination utilities.
- Slug generation.
- Response mappers.
- Business rules.
- Authorization decisions.

### Integration tests

Test:

- Database-backed service operations.
- Project publication rules.
- Project and technology relationships.
- Contact message creation.
- Administrator access.
- Media metadata operations.

### API tests

Test:

- HTTP status codes.
- Response formats.
- Authentication behavior.
- Invalid input handling.
- Public/private content boundaries.
- Pagination.
- Rate limiting.

### Essential security tests

1. A visitor cannot retrieve unpublished projects.
2. A visitor cannot access administrative endpoints.
3. An authenticated non-admin cannot manage content.
4. An administrator can manage authorized resources.
5. A request with an invalid token is rejected.
6. Sensitive configuration values never appear in responses.
7. Contact submissions are rate-limited.
8. Invalid file uploads are rejected.

---

## 22. Definition of API completion

The API is considered ready for frontend integration when:

- [ ] Health and readiness endpoints work.
- [ ] Public profile endpoint works.
- [ ] Public project list and detail endpoints work.
- [ ] Project categories and technologies are available.
- [ ] Experience and education endpoints work.
- [ ] Skills endpoints work.
- [ ] Contact form submissions are validated and persisted.
- [ ] Supabase Auth token verification works.
- [ ] Administrator authorization works.
- [ ] Administrative project CRUD works.
- [ ] Administrative experience and education CRUD works.
- [ ] Administrative skill and technology management works.
- [ ] Contact message management works.
- [ ] Media upload and deletion work.
- [ ] Pagination and filtering are tested.
- [ ] Error responses are consistent.
- [ ] Swagger documentation reflects implemented endpoints.
- [ ] Automated tests pass.
- [ ] Production secrets are not exposed.

---

## 23. Relationship to other architecture documents

This document must remain consistent with:

- `system-architecture.md` — overall architecture and technology decisions.
- `database-schema.md` — database entities, relationships, constraints, and indexes.
- `frontend-architecture.md` — frontend API consumption and state ownership.
- `security-architecture.md` — authentication, authorization, secrets, and operational security.
- `tasks.md` — implementation sequence and verification criteria.

When a database or API contract changes, update the relevant documents together.

**End of API Specification.**