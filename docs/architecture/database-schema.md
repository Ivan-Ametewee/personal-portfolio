# Personal Portfolio Website --- Database Schema

**Document:** `database-schema.md`\
**Status:** Proposed schema\
**Version:** 1.0\
**Database:** Supabase PostgreSQL\
**ORM:** Prisma\
**Primary access path:** Node.js / Express API through Prisma

------------------------------------------------------------------------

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

---

## 1. Purpose and scope

This document defines the relational database model for the personal
portfolio platform.

The database stores structured information that the owner manages
through the private admin dashboard and that visitors retrieve through
public REST endpoints.

The schema supports:

-   A professional profile.
-   Projects and project case studies.
-   Project categories.
-   Technologies and project-technology relationships.
-   Ordered project features.
-   Professional experience.
-   Skills and skill categories.
-   Education records.
-   Contact messages.
-   Media assets.
-   Administrator authorization.

The schema is intentionally content-oriented. Interactive project demos
should initially use local synthetic fixtures and should not store their
simulation state in the portfolio database.

### 1.1 Data ownership

The Node.js API is the trusted application data-access layer.

-   Public users can read published portfolio content through public API
    endpoints.
-   Public users can submit contact messages through a validated
    endpoint.
-   Administrators can create, update, publish, archive, and delete
    content through protected API endpoints.
-   The browser must not receive the Supabase service-role key or
    database credentials.
-   Prisma migrations are the authoritative mechanism for schema
    changes.

------------------------------------------------------------------------

## 2. Database design principles

1.  Use PostgreSQL UUID primary keys for application entities.
2.  Use foreign keys to enforce relationships.
3.  Use unique constraints for slugs and canonical names where
    appropriate.
4.  Use `TIMESTAMPTZ` for event and audit timestamps.
5.  Use `DATE` for date-only employment and education periods.
6.  Store media object paths rather than relying exclusively on
    generated public URLs.
7.  Normalize reusable categories and technologies.
8.  Use explicit publication and status fields.
9.  Index columns used by common filters and joins.
10. Do not store secrets, passwords, access tokens, or payment
    credentials in portfolio content tables.
11. Use database constraints for invariants that must hold regardless of
    which application code writes the data.
12. Use transactions when an operation modifies multiple related
    records.

------------------------------------------------------------------------

## 3. Entity overview

Core entities:

  -----------------------------------------------------------------------
  Entity                              Purpose
  ----------------------------------- -----------------------------------
  `Profile`                           Public professional identity and
                                      contact links

  `ProjectCategory`                   Classification of portfolio
                                      projects

  `Project`                           Project overview and case-study
                                      content

  `ProjectFeature`                    Ordered project features

  `Technology`                        Reusable technology catalogue

  `ProjectTechnology`                 Many-to-many project/technology
                                      join

  `Experience`                        Professional and internship history

  `SkillCategory`                     Grouping of technical skills

  `Skill`                             Individual technical skills

  `Education`                         Academic history

  `ContactMessage`                    Visitor-submitted contact messages

  `MediaAsset`                        Metadata for objects in Supabase
                                      Storage

  `AdminProfile`                      Application-level administrator
                                      authorization mapping
  -----------------------------------------------------------------------

### 3.1 Relationship diagram

``` mermaid
erDiagram
    PROFILE {
        uuid id PK
        string full_name
        string headline
        text biography
        string email
        string location
    }

    PROJECT_CATEGORY ||--o{ PROJECT : categorizes
    PROJECT ||--o{ PROJECT_FEATURE : contains
    PROJECT ||--o{ PROJECT_TECHNOLOGY : uses
    TECHNOLOGY ||--o{ PROJECT_TECHNOLOGY : referenced_by
    PROJECT ||--o{ MEDIA_ASSET : displays
    PROFILE ||--o{ EXPERIENCE : has
    PROFILE ||--o{ EDUCATION : has
    SKILL_CATEGORY ||--o{ SKILL : groups
    PROFILE ||--o{ CONTACT_MESSAGE : receives

    PROJECT_CATEGORY {
        uuid id PK
        string name
        string slug UK
    }

    PROJECT {
        uuid id PK
        uuid category_id FK
        string title
        string slug UK
        string status
        boolean featured
        boolean published
    }

    PROJECT_FEATURE {
        uuid id PK
        uuid project_id FK
        string title
        text description
        int display_order
    }

    TECHNOLOGY {
        uuid id PK
        string name UK
        string slug UK
        string category
    }

    PROJECT_TECHNOLOGY {
        uuid project_id PK,FK
        uuid technology_id PK,FK
    }

    EXPERIENCE {
        uuid id PK
        uuid profile_id FK
        string organization
        string position
        date start_date
        date end_date
    }

    SKILL_CATEGORY {
        uuid id PK
        string name UK
        int display_order
    }

    SKILL {
        uuid id PK
        uuid category_id FK
        string name
        string proficiency_level
    }

    EDUCATION {
        uuid id PK
        uuid profile_id FK
        string institution
        string qualification
        date start_date
        date end_date
    }

    CONTACT_MESSAGE {
        uuid id PK
        uuid profile_id FK
        string full_name
        string email
        text message
        string status
    }

    MEDIA_ASSET {
        uuid id PK
        uuid project_id FK
        string bucket
        string storage_path
        string mime_type
    }
```

------------------------------------------------------------------------

## 4. PostgreSQL conventions

### 4.1 Identifiers

-   Primary keys: UUID.
-   Generate UUIDs in PostgreSQL or through Prisma's UUID support.
-   Foreign-key columns should use the same UUID type.
-   Use `@map` and `@@map` only where a deliberate database naming
    convention requires it.

### 4.2 Naming

Recommended database naming:

-   Tables: snake_case plural or consistent model-to-table mappings.
-   Columns: snake_case.
-   Prisma models: PascalCase singular.
-   Prisma fields: camelCase.
-   Enum values: uppercase or stable lowercase values; use one
    convention consistently.

The Prisma example below uses camelCase fields and maps tables to
snake_case names.

### 4.3 Timestamps

Use:

-   `createdAt`: creation timestamp.
-   `updatedAt`: last modification timestamp.
-   `publishedAt`: publication timestamp, nullable until published.

Store timestamps in UTC using PostgreSQL `TIMESTAMPTZ`. Convert to the
visitor's locale in the frontend.

### 4.4 Date-only values

Use PostgreSQL `DATE` for employment, internship, and education
start/end dates when the time of day is not meaningful.

For ongoing records, use a nullable `endDate` and a separate
`currentlyWorking` or equivalent flag. Enforce consistency in the
application and, where practical, through a database check constraint.

------------------------------------------------------------------------

## 5. Table specifications

### 5.1 `profiles`

Stores the public professional identity. The initial application
supports one primary profile, but the table uses a UUID key to avoid
hardcoding an identity into other records.

  ----------------------------------------------------------------------------------
  Column                     PostgreSQL type               Nullable Constraints /
                                                                    notes
  -------------------------- ---------------- --------------------- ----------------
  `id`                       UUID                                No Primary key

  `full_name`                VARCHAR(160)                        No Public display
                                                                    name

  `headline`                 VARCHAR(240)                        No Professional
                                                                    headline

  `biography`                TEXT                               Yes Long-form
                                                                    introduction

  `email`                    VARCHAR(320)                       Yes Public contact
                                                                    email if
                                                                    intended

  `location`                 VARCHAR(160)                       Yes General location
                                                                    only

  `profile_image_asset_id`   UUID                               Yes Optional FK to
                                                                    media asset; can
                                                                    be added after
                                                                    media table

  `github_url`               TEXT                               Yes Validated URL

  `linkedin_url`             TEXT                               Yes Validated URL

  `website_url`              TEXT                               Yes Canonical site
                                                                    URL

  `cv_asset_id`              UUID                               Yes Optional FK to
                                                                    media asset

  `created_at`               TIMESTAMPTZ                         No Default current
                                                                    timestamp

  `updated_at`               TIMESTAMPTZ                         No Updated on
                                                                    modification
  ----------------------------------------------------------------------------------

There should normally be one active profile record. Enforce this in
application logic or add a singleton configuration approach if multiple
profile rows are not required.

Do not expose private contact details simply because they exist in the
database. The public profile API should use an explicit response DTO.

### 5.2 `project_categories`

Stores reusable project categories.

  Column            PostgreSQL type     Nullable Constraints / notes
  ----------------- ----------------- ---------- ---------------------------
  `id`              UUID                      No Primary key
  `name`            VARCHAR(100)              No Unique
  `slug`            VARCHAR(120)              No Unique
  `description`     TEXT                     Yes Category description
  `display_order`   INTEGER                   No Default 0
  `created_at`      TIMESTAMPTZ               No Default current timestamp
  `updated_at`      TIMESTAMPTZ               No Updated on modification

Suggested seed categories:

-   Software Engineering
-   Full-Stack Development
-   Mobile Application Development
-   FinTech and AI
-   Embedded Systems and IoT
-   Automation and Integration
-   Networking and Infrastructure
-   Enterprise IT Solutions

A project belongs to one primary category. If multiple category
membership becomes necessary, replace the single `categoryId`
relationship with a many-to-many join table.

### 5.3 `projects`

Stores project overviews and case-study content.

  ----------------------------------------------------------------------------------------
  Column                     PostgreSQL type               Nullable Constraints / notes
  -------------------------- ---------------- --------------------- ----------------------
  `id`                       UUID                                No Primary key

  `category_id`              UUID                               Yes FK to
                                                                    `project_categories`

  `title`                    VARCHAR(180)                        No Project title

  `slug`                     VARCHAR(200)                        No Unique, URL-safe

  `short_description`        VARCHAR(400)                        No Card summary

  `description`              TEXT                                No Full overview

  `problem_statement`        TEXT                               Yes Problem addressed

  `objectives`               JSONB                               No Ordered string array

  `solution`                 TEXT                               Yes Solution narrative

  `architecture`             TEXT                               Yes Architecture summary
                                                                    or Markdown

  `implementation_details`   TEXT                               Yes Technical
                                                                    implementation

  `challenges`               JSONB                               No Ordered string array

  `lessons_learned`          JSONB                               No Ordered string array

  `status`                   ProjectStatus                       No Completed, in
                                                                    progress, prototype,
                                                                    concept

  `demo_type`                DemoType                            No Interactive, video,
                                                                    screenshots, none

  `demo_path`                VARCHAR(300)                       Yes Internal route for an
                                                                    interactive demo

  `github_url`               TEXT                               Yes Public repository URL

  `live_url`                 TEXT                               Yes Public deployed URL

  `thumbnail_asset_id`       UUID                               Yes Optional FK to media
                                                                    asset

  `featured`                 BOOLEAN                             No Default false

  `published`                BOOLEAN                             No Default false

  `display_order`            INTEGER                             No Default 0

  `start_date`               DATE                               Yes Project start date

  `end_date`                 DATE                               Yes Completion date, if
                                                                    applicable

  `published_at`             TIMESTAMPTZ                        Yes Set when published

  `created_at`               TIMESTAMPTZ                         No Default current
                                                                    timestamp

  `updated_at`               TIMESTAMPTZ                         No Updated on
                                                                    modification
  ----------------------------------------------------------------------------------------

**Status semantics**

-   `COMPLETED`: the described scope is complete.
-   `IN_PROGRESS`: active development or implementation continues.
-   `PROTOTYPE`: a working proof-of-concept or limited implementation.
-   `CONCEPT`: design or proposal without a completed implementation.

Do not use `COMPLETED` to describe a project that is only planned.

**Publication semantics**

-   `published = false`: visible only through authorized admin APIs.
-   `published = true`: eligible for public API responses.
-   `publishedAt`: populated when published and cleared or retained
    according to the chosen unpublish policy. Recommended: retain the
    last publication timestamp for audit/history and use `published` as
    the visibility switch.

The public API must always filter by `published = true`. A frontend
filter is not sufficient.

### 5.4 `project_features`

Stores ordered features for each project.

  Column            PostgreSQL type     Nullable Constraints / notes
  ----------------- ----------------- ---------- --------------------------------
  `id`              UUID                      No Primary key
  `project_id`      UUID                      No FK to projects, cascade delete
  `title`           VARCHAR(180)              No Feature name
  `description`     TEXT                      No Feature explanation
  `display_order`   INTEGER                   No Default 0
  `created_at`      TIMESTAMPTZ               No Default current timestamp
  `updated_at`      TIMESTAMPTZ               No Updated on modification

Use `display_order` to preserve the intended feature sequence.

### 5.5 `technologies`

Stores reusable technology and tool records.

  Column          PostgreSQL type        Nullable Constraints / notes
  --------------- -------------------- ---------- -------------------------------------
  `id`            UUID                         No Primary key
  `name`          VARCHAR(120)                 No Unique canonical name
  `slug`          VARCHAR(140)                 No Unique
  `category`      TechnologyCategory           No Broad discipline
  `icon_url`      TEXT                        Yes Optional icon asset URL
  `website_url`   TEXT                        Yes Official product documentation/site
  `created_at`    TIMESTAMPTZ                  No Default current timestamp
  `updated_at`    TIMESTAMPTZ                  No Updated on modification

Suggested technology categories:

-   Programming language
-   Frontend
-   Backend
-   Database
-   Mobile
-   Networking
-   Embedded systems
-   Cloud and infrastructure
-   Monitoring
-   Development tools
-   AI and data
-   Payment integration

Use one canonical record for each technology, e.g. `React`, `Node.js`,
`PostgreSQL`, and `LibreNMS`.

### 5.6 `project_technologies`

Many-to-many join between projects and technologies.

  Column            PostgreSQL type     Nullable Constraints / notes
  ----------------- ----------------- ---------- ---------------------
  `project_id`      UUID                      No FK to projects
  `technology_id`   UUID                      No FK to technologies
  `display_order`   INTEGER                   No Default 0

Primary key: `(project_id, technology_id)`.

Delete join records when a project or technology is deleted. Do not
delete a technology that is still referenced unless the operation is
intentional and all references are handled.

### 5.7 `experiences`

Stores employment, internships, national service, and relevant
professional engagements.

  ---------------------------------------------------------------------------------------------
  Column                         PostgreSQL type               Nullable Constraints / notes
  ------------------------------ ---------------- --------------------- -----------------------
  `id`                           UUID                                No Primary key

  `profile_id`                   UUID                                No FK to profiles

  `organization`                 VARCHAR(180)                        No Employer/organization

  `position`                     VARCHAR(180)                        No Role/title

  `employment_type`              EmploymentType                      No Employment, internship,
                                                                        national service,
                                                                        contract, other

  `location`                     VARCHAR(160)                       Yes General location

  `description`                  TEXT                               Yes Overview

  `responsibilities`             JSONB                               No Ordered string array

  `achievements`                 JSONB                               No Ordered string array

  `technologies`                 JSONB                               No Optional descriptive
                                                                        technology names;
                                                                        normalized join can be
                                                                        added later

  `start_date`                   DATE                                No Start date

  `end_date`                     DATE                               Yes Null while ongoing

  `currently_working`            BOOLEAN                             No Default false

  `organization_logo_asset_id`   UUID                               Yes Optional FK to media
                                                                        asset

  `display_order`                INTEGER                             No Default 0

  `published`                    BOOLEAN                             No Default true

  `created_at`                   TIMESTAMPTZ                         No Default current
                                                                        timestamp

  `updated_at`                   TIMESTAMPTZ                         No Updated on modification
  ---------------------------------------------------------------------------------------------

For an ongoing role, `currentlyWorking = true` and `endDate = null`. For
a completed role, `currentlyWorking = false` and `endDate` should be
present.

Where a person held multiple separate internships at the same
organization, store them as separate experience records with accurate
dates.

Do not publish confidential project names, customer information, or
internal employer documentation.

### 5.8 `skill_categories`

  Column            PostgreSQL type     Nullable Constraints / notes
  ----------------- ----------------- ---------- ---------------------------
  `id`              UUID                      No Primary key
  `name`            VARCHAR(100)              No Unique
  `description`     TEXT                     Yes Optional explanation
  `display_order`   INTEGER                   No Default 0
  `created_at`      TIMESTAMPTZ               No Default current timestamp
  `updated_at`      TIMESTAMPTZ               No Updated on modification

Suggested categories:

-   Programming
-   Frontend Development
-   Backend Development
-   Mobile Development
-   Databases
-   Networking
-   Embedded Systems
-   Cloud and Infrastructure
-   Monitoring and Operations
-   AI and Data
-   Development Tools

### 5.9 `skills`

  --------------------------------------------------------------------------------
  Column                PostgreSQL type                 Nullable Constraints /
                                                                 notes
  --------------------- ------------------ --------------------- -----------------
  `id`                  UUID                                  No Primary key

  `category_id`         UUID                                  No FK to skill
                                                                 categories

  `name`                VARCHAR(120)                          No Skill name

  `description`         TEXT                                 Yes Context or
                                                                 evidence

  `proficiency_level`   ProficiencyLevel                      No Experience
                                                                 classification,
                                                                 not a percentage

  `display_order`       INTEGER                               No Default 0

  `published`           BOOLEAN                               No Default true

  `created_at`          TIMESTAMPTZ                           No Default current
                                                                 timestamp

  `updated_at`          TIMESTAMPTZ                           No Updated on
                                                                 modification
  --------------------------------------------------------------------------------

Suggested proficiency values:

-   `LEARNING`
-   `WORKING_KNOWLEDGE`
-   `PROJECT_EXPERIENCE`
-   `HANDS_ON_EXPERIENCE`

These values should describe evidence and experience, not imply an
objectively measured percentage.

### 5.10 `education`

  Column             PostgreSQL type     Nullable Constraints / notes
  ------------------ ----------------- ---------- -------------------------------
  `id`               UUID                      No Primary key
  `profile_id`       UUID                      No FK to profiles
  `institution`      VARCHAR(180)              No School or institution
  `qualification`    VARCHAR(180)              No Degree or certificate
  `specialization`   VARCHAR(180)             Yes Programme or subject
  `description`      TEXT                     Yes Additional details
  `start_date`       DATE                     Yes Start date
  `end_date`         DATE                     Yes Completion date
  `grade`            VARCHAR(120)             Yes Optional grade or distinction
  `display_order`    INTEGER                   No Default 0
  `published`        BOOLEAN                   No Default true
  `created_at`       TIMESTAMPTZ               No Default current timestamp
  `updated_at`       TIMESTAMPTZ               No Updated on modification

### 5.11 `contact_messages`

Stores messages submitted through the public contact form.

  Column         PostgreSQL type          Nullable Constraints / notes
  -------------- ---------------------- ---------- ----------------------------
  `id`           UUID                           No Primary key
  `profile_id`   UUID                          Yes FK to recipient profile
  `full_name`    VARCHAR(160)                   No Sender's name
  `email`        VARCHAR(320)                   No Sender's email
  `subject`      VARCHAR(200)                   No Subject
  `message`      TEXT                           No Message body
  `status`       ContactMessageStatus           No Default NEW
  `source`       VARCHAR(80)                   Yes Optional form/source label
  `created_at`   TIMESTAMPTZ                    No Default current timestamp
  `updated_at`   TIMESTAMPTZ                    No Updated on modification

Suggested statuses:

-   `NEW`
-   `READ`
-   `REPLIED`
-   `ARCHIVED`
-   `SPAM`

Security and privacy requirements:

-   Never expose this table through a public GET endpoint.
-   Only administrators may list or read messages.
-   Validate all fields and enforce maximum lengths.
-   Rate-limit submissions.
-   Avoid logging message bodies.
-   Define a retention policy for old messages.
-   Do not collect IP addresses unless there is a clear operational need
    and an appropriate privacy policy.

### 5.12 `media_assets`

Stores metadata about objects in Supabase Storage. The file bytes remain
in Storage; they are not stored in PostgreSQL.

  Column            PostgreSQL type     Nullable Constraints / notes
  ----------------- ----------------- ---------- ------------------------------------
  `id`              UUID                      No Primary key
  `project_id`      UUID                     Yes Optional FK to project
  `bucket`          VARCHAR(100)              No Supabase bucket name
  `storage_path`    TEXT                      No Object path within bucket
  `file_name`       VARCHAR(255)              No Safe display filename
  `mime_type`       VARCHAR(120)              No Validated MIME type
  `file_size`       BIGINT                    No Positive byte count
  `alt_text`        VARCHAR(300)             Yes Accessibility text
  `caption`         VARCHAR(500)             Yes Optional caption
  `media_type`      MediaType                 No IMAGE, VIDEO, DOCUMENT, OTHER
  `visibility`      MediaVisibility           No PUBLIC or PRIVATE
  `display_order`   INTEGER                   No Default 0
  `uploaded_by`     UUID                     Yes Supabase Auth user ID, if recorded
  `created_at`      TIMESTAMPTZ               No Default current timestamp
  `updated_at`      TIMESTAMPTZ               No Updated on modification

Unique constraint: `(bucket, storage_path)`.

For public media, derive or store the public URL through the storage
integration. For private media, generate signed URLs when required. Do
not assume a public URL can be generated for a private bucket.

A media record may be linked to a project. Profile image, CV, or
organization logo references can be modelled as dedicated nullable
foreign keys or a generalized media relationship table. For the initial
schema, use dedicated references where a stable one-to-one relationship
is required and avoid polymorphic foreign keys without referential
integrity.

### 5.13 `admin_profiles`

Maps a Supabase Auth user ID to application-level administrator
authorization.

  Column           PostgreSQL type     Nullable Constraints / notes
  ---------------- ----------------- ---------- ------------------------------
  `id`             UUID                      No Primary key
  `auth_user_id`   UUID                      No Unique Supabase Auth user ID
  `role`           AdminRole                 No Default ADMIN
  `active`         BOOLEAN                   No Default true
  `created_at`     TIMESTAMPTZ               No Default current timestamp
  `updated_at`     TIMESTAMPTZ               No Updated on modification

The `auth_user_id` references the Supabase Auth user identity. Depending
on the selected migration and Prisma setup, the reference to the
`auth.users` schema may be managed through SQL migrations rather than a
normal Prisma relation.

Never create a public registration endpoint for administrators.
Provision the initial administrator through a controlled Supabase Auth
process and insert the matching authorization record through a trusted
administrative operation or migration/seed process.

The API must verify the Supabase access token and then check that the
corresponding admin record exists and is active.

------------------------------------------------------------------------

## 6. Enums

Recommended PostgreSQL enums:

``` sql
CREATE TYPE project_status AS ENUM (
  'COMPLETED',
  'IN_PROGRESS',
  'PROTOTYPE',
  'CONCEPT'
);

CREATE TYPE demo_type AS ENUM (
  'INTERACTIVE',
  'VIDEO',
  'SCREENSHOTS',
  'NONE'
);

CREATE TYPE employment_type AS ENUM (
  'EMPLOYMENT',
  'INTERNSHIP',
  'NATIONAL_SERVICE',
  'CONTRACT',
  'OTHER'
);

CREATE TYPE proficiency_level AS ENUM (
  'LEARNING',
  'WORKING_KNOWLEDGE',
  'PROJECT_EXPERIENCE',
  'HANDS_ON_EXPERIENCE'
);

CREATE TYPE contact_message_status AS ENUM (
  'NEW',
  'READ',
  'REPLIED',
  'ARCHIVED',
  'SPAM'
);

CREATE TYPE technology_category AS ENUM (
  'PROGRAMMING_LANGUAGE',
  'FRONTEND',
  'BACKEND',
  'DATABASE',
  'MOBILE',
  'NETWORKING',
  'EMBEDDED_SYSTEMS',
  'CLOUD_INFRASTRUCTURE',
  'MONITORING',
  'DEVELOPMENT_TOOLS',
  'AI_DATA',
  'PAYMENT_INTEGRATION',
  'OTHER'
);

CREATE TYPE media_type AS ENUM (
  'IMAGE',
  'VIDEO',
  'DOCUMENT',
  'OTHER'
);

CREATE TYPE media_visibility AS ENUM (
  'PUBLIC',
  'PRIVATE'
);

CREATE TYPE admin_role AS ENUM (
  'ADMIN'
);
```

If the application later supports multiple administrators with different
permissions, expand `admin_role` deliberately and implement role-based
authorization in the API.

------------------------------------------------------------------------

## 7. Prisma schema reference

The following is a starting Prisma model design. It should be validated
against the selected Prisma version and Supabase connection
configuration before applying migrations. PostgreSQL enum names and
table mappings should match the SQL/database naming conventions used by
the migration history.

``` prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

enum ProjectStatus {
  COMPLETED
  IN_PROGRESS
  PROTOTYPE
  CONCEPT

  @@map("project_status")
}

enum DemoType {
  INTERACTIVE
  VIDEO
  SCREENSHOTS
  NONE

  @@map("demo_type")
}

enum EmploymentType {
  EMPLOYMENT
  INTERNSHIP
  NATIONAL_SERVICE
  CONTRACT
  OTHER

  @@map("employment_type")
}

enum ProficiencyLevel {
  LEARNING
  WORKING_KNOWLEDGE
  PROJECT_EXPERIENCE
  HANDS_ON_EXPERIENCE

  @@map("proficiency_level")
}

enum ContactMessageStatus {
  NEW
  READ
  REPLIED
  ARCHIVED
  SPAM

  @@map("contact_message_status")
}

enum TechnologyCategory {
  PROGRAMMING_LANGUAGE
  FRONTEND
  BACKEND
  DATABASE
  MOBILE
  NETWORKING
  EMBEDDED_SYSTEMS
  CLOUD_INFRASTRUCTURE
  MONITORING
  DEVELOPMENT_TOOLS
  AI_DATA
  PAYMENT_INTEGRATION
  OTHER

  @@map("technology_category")
}

enum MediaType {
  IMAGE
  VIDEO
  DOCUMENT
  OTHER

  @@map("media_type")
}

enum MediaVisibility {
  PUBLIC
  PRIVATE

  @@map("media_visibility")
}

enum AdminRole {
  ADMIN

  @@map("admin_role")
}

model Profile {
  id          String   @id @default(uuid()) @db.Uuid
  fullName    String   @map("full_name") @db.VarChar(160)
  headline    String   @db.VarChar(240)
  biography   String?  @db.Text
  email       String?  @db.VarChar(320)
  location    String?  @db.VarChar(160)
  githubUrl   String?  @map("github_url") @db.Text
  linkedinUrl String?  @map("linkedin_url") @db.Text
  websiteUrl  String?  @map("website_url") @db.Text
  createdAt   DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt   DateTime @updatedAt @map("updated_at") @db.Timestamptz(6)

  experiences     Experience[]
  education       Education[]
  contactMessages ContactMessage[]

  @@map("profiles")
}

model ProjectCategory {
  id           String   @id @default(uuid()) @db.Uuid
  name         String   @unique @db.VarChar(100)
  slug         String   @unique @db.VarChar(120)
  description  String?  @db.Text
  displayOrder Int      @default(0) @map("display_order")
  createdAt    DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt    DateTime @updatedAt @map("updated_at") @db.Timestamptz(6)

  projects Project[]

  @@map("project_categories")
}

model Project {
  id                     String        @id @default(uuid()) @db.Uuid
  categoryId             String?       @map("category_id") @db.Uuid
  title                  String        @db.VarChar(180)
  slug                   String        @unique @db.VarChar(200)
  shortDescription       String        @map("short_description") @db.VarChar(400)
  description            String        @db.Text
  problemStatement       String?       @map("problem_statement") @db.Text
  objectives             Json          @default("[]") @db.JsonB
  solution               String?       @db.Text
  architecture           String?       @db.Text
  implementationDetails  String?       @map("implementation_details") @db.Text
  challenges             Json          @default("[]") @db.JsonB
  lessonsLearned         Json          @default("[]") @map("lessons_learned") @db.JsonB
  status                 ProjectStatus @default(IN_PROGRESS)
  demoType               DemoType      @default(NONE) @map("demo_type")
  demoPath               String?       @map("demo_path") @db.VarChar(300)
  githubUrl              String?       @map("github_url") @db.Text
  liveUrl                String?       @map("live_url") @db.Text
  featured               Boolean       @default(false)
  published              Boolean       @default(false)
  displayOrder           Int           @default(0) @map("display_order")
  startDate              DateTime?     @map("start_date") @db.Date
  endDate                DateTime?     @map("end_date") @db.Date
  publishedAt            DateTime?     @map("published_at") @db.Timestamptz(6)
  createdAt              DateTime      @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt              DateTime      @updatedAt @map("updated_at") @db.Timestamptz(6)

  category     ProjectCategory?    @relation(fields: [categoryId], references: [id], onDelete: SetNull)
  features     ProjectFeature[]
  technologies ProjectTechnology[]
  mediaAssets  MediaAsset[]

  @@index([published, featured, displayOrder])
  @@index([categoryId, published])
  @@index([createdAt])
  @@map("projects")
}

model ProjectFeature {
  id           String   @id @default(uuid()) @db.Uuid
  projectId    String   @map("project_id") @db.Uuid
  title        String   @db.VarChar(180)
  description  String   @db.Text
  displayOrder Int      @default(0) @map("display_order")
  createdAt    DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt    DateTime @updatedAt @map("updated_at") @db.Timestamptz(6)

  project Project @relation(fields: [projectId], references: [id], onDelete: Cascade)

  @@index([projectId, displayOrder])
  @@map("project_features")
}

model Technology {
  id         String             @id @default(uuid()) @db.Uuid
  name       String             @unique @db.VarChar(120)
  slug       String             @unique @db.VarChar(140)
  category   TechnologyCategory
  iconUrl    String?            @map("icon_url") @db.Text
  websiteUrl String?            @map("website_url") @db.Text
  createdAt  DateTime           @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt  DateTime           @updatedAt @map("updated_at") @db.Timestamptz(6)

  projects ProjectTechnology[]

  @@index([category])
  @@map("technologies")
}

model ProjectTechnology {
  projectId    String @map("project_id") @db.Uuid
  technologyId String @map("technology_id") @db.Uuid
  displayOrder Int    @default(0) @map("display_order")

  project Project @relation(fields: [projectId], references: [id], onDelete: Cascade)
  technology Technology @relation(fields: [technologyId], references: [id], onDelete: Cascade)

  @@id([projectId, technologyId])
  @@index([technologyId])
  @@map("project_technologies")
}

model Experience {
  id                     String         @id @default(uuid()) @db.Uuid
  profileId              String         @map("profile_id") @db.Uuid
  organization            String         @db.VarChar(180)
  position                String         @db.VarChar(180)
  employmentType          EmploymentType @map("employment_type")
  location                String?        @db.VarChar(160)
  description             String?        @db.Text
  responsibilities        Json           @default("[]") @db.JsonB
  achievements            Json           @default("[]") @db.JsonB
  technologies            Json           @default("[]") @db.JsonB
  startDate               DateTime       @map("start_date") @db.Date
  endDate                 DateTime?      @map("end_date") @db.Date
  currentlyWorking        Boolean        @default(false) @map("currently_working")
  displayOrder            Int            @default(0) @map("display_order")
  published               Boolean        @default(true)
  createdAt               DateTime       @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt               DateTime       @updatedAt @map("updated_at") @db.Timestamptz(6)

  profile Profile @relation(fields: [profileId], references: [id], onDelete: Cascade)

  @@index([profileId, published, displayOrder])
  @@index([startDate])
  @@map("experiences")
}

model SkillCategory {
  id           String   @id @default(uuid()) @db.Uuid
  name         String   @unique @db.VarChar(100)
  description  String?  @db.Text
  displayOrder Int      @default(0) @map("display_order")
  createdAt    DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt    DateTime @updatedAt @map("updated_at") @db.Timestamptz(6)

  skills Skill[]

  @@map("skill_categories")
}

model Skill {
  id                String           @id @default(uuid()) @db.Uuid
  categoryId        String           @map("category_id") @db.Uuid
  name              String           @db.VarChar(120)
  description       String?          @db.Text
  proficiencyLevel  ProficiencyLevel @default(PROJECT_EXPERIENCE) @map("proficiency_level")
  displayOrder      Int              @default(0) @map("display_order")
  published         Boolean          @default(true)
  createdAt         DateTime         @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt         DateTime         @updatedAt @map("updated_at") @db.Timestamptz(6)

  category SkillCategory @relation(fields: [categoryId], references: [id], onDelete: Restrict)

  @@unique([categoryId, name])
  @@index([categoryId, published, displayOrder])
  @@map("skills")
}

model Education {
  id             String   @id @default(uuid()) @db.Uuid
  profileId      String   @map("profile_id") @db.Uuid
  institution    String   @db.VarChar(180)
  qualification  String   @db.VarChar(180)
  specialization String?  @db.VarChar(180)
  description    String?  @db.Text
  startDate      DateTime? @map("start_date") @db.Date
  endDate        DateTime? @map("end_date") @db.Date
  grade          String?  @db.VarChar(120)
  displayOrder   Int      @default(0) @map("display_order")
  published      Boolean  @default(true)
  createdAt      DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt      DateTime @updatedAt @map("updated_at") @db.Timestamptz(6)

  profile Profile @relation(fields: [profileId], references: [id], onDelete: Cascade)

  @@index([profileId, published, displayOrder])
  @@map("education")
}

model ContactMessage {
  id        String               @id @default(uuid()) @db.Uuid
  profileId String?              @map("profile_id") @db.Uuid
  fullName  String               @map("full_name") @db.VarChar(160)
  email     String               @db.VarChar(320)
  subject   String               @db.VarChar(200)
  message   String               @db.Text
  status    ContactMessageStatus @default(NEW)
  source    String?              @db.VarChar(80)
  createdAt DateTime             @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt DateTime             @updatedAt @map("updated_at") @db.Timestamptz(6)

  profile Profile? @relation(fields: [profileId], references: [id], onDelete: SetNull)

  @@index([status, createdAt])
  @@index([createdAt])
  @@map("contact_messages")
}

model MediaAsset {
  id           String         @id @default(uuid()) @db.Uuid
  projectId    String?        @map("project_id") @db.Uuid
  bucket       String         @db.VarChar(100)
  storagePath  String         @map("storage_path") @db.Text
  fileName     String         @map("file_name") @db.VarChar(255)
  mimeType     String         @map("mime_type") @db.VarChar(120)
  fileSize     BigInt         @map("file_size")
  altText      String?        @map("alt_text") @db.VarChar(300)
  caption      String?        @db.VarChar(500)
  mediaType    MediaType      @map("media_type")
  visibility   MediaVisibility @default(PUBLIC)
  displayOrder Int            @default(0) @map("display_order")
  uploadedBy   String?        @map("uploaded_by") @db.Uuid
  createdAt    DateTime       @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt    DateTime       @updatedAt @map("updated_at") @db.Timestamptz(6)

  project Project? @relation(fields: [projectId], references: [id], onDelete: SetNull)

  @@unique([bucket, storagePath])
  @@index([projectId, displayOrder])
  @@index([visibility, mediaType])
  @@map("media_assets")
}

model AdminProfile {
  id         String    @id @default(uuid()) @db.Uuid
  authUserId String    @unique @map("auth_user_id") @db.Uuid
  role       AdminRole @default(ADMIN)
  active     Boolean   @default(true)
  createdAt  DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt  DateTime  @updatedAt @map("updated_at") @db.Timestamptz(6)

  @@map("admin_profiles")
}
```

### 7.1 Important Prisma implementation notes

1.  The `Profile` model above intentionally does not include
    profile-image or CV foreign keys in the initial Prisma example. Add
    them after deciding whether to use dedicated media relations and
    relation names. This avoids ambiguous multiple relations between
    `Profile` and `MediaAsset`.
2.  `AdminProfile.authUserId` is a UUID mapping to a Supabase Auth user.
    A cross-schema foreign key to `auth.users` may be created in a SQL
    migration if desired; Prisma may not manage that relation directly
    in the same way as application tables.
3.  Prisma's `@updatedAt` is maintained by Prisma Client. If other
    database writers are introduced, add database triggers to guarantee
    update timestamps.
4.  JSON fields must be validated by Zod before writing. Do not accept
    arbitrary JSON from admin clients.
5.  Add SQL `CHECK` constraints for date and file-size invariants in
    migrations where they are not expressible in the Prisma schema.
6.  Validate the Prisma schema with the exact installed Prisma version
    before generating or applying migrations.

------------------------------------------------------------------------

## 8. Constraints and data integrity

Recommended constraints:

### Projects

-   `slug` must be unique.
-   `title` and `short_description` must not be blank.
-   `end_date` must not precede `start_date`.
-   `published = true` should require the minimum content needed for a
    useful public case study.
-   `demo_type = INTERACTIVE` should require a valid internal
    `demo_path`.
-   `demo_type = NONE` should not expose a demo route.
-   Featured projects must also be published in public query results.

### Experiences

-   `end_date` must not precede `start_date`.
-   `currently_working = true` requires `end_date IS NULL`.
-   `currently_working = false` should normally have an end date for
    completed employment records.
-   Public queries must filter unpublished records.

### Education

-   If both dates are supplied, `end_date` must not precede
    `start_date`.
-   Do not require dates for records where they are genuinely unknown.

### Skills

-   `(category_id, name)` must be unique.
-   Proficiency must use the approved enum values.
-   Public queries must filter unpublished records.

### Contact messages

-   Enforce maximum input lengths in the API and database.
-   Never allow public callers to set message status.
-   Status changes are administrator-only.

### Media

-   `file_size` must be greater than zero.
-   MIME type must be on an allowlist.
-   `(bucket, storage_path)` must be unique.
-   Upload size limits must be enforced before or during storage upload.
-   A media record must not be treated as public solely because a URL is
    present; use its visibility and bucket policy.

------------------------------------------------------------------------

## 9. Index strategy

Create indexes for common read and admin query patterns.

  --------------------------------------------------------------------------------------------
  Table                    Index                                       Reason
  ------------------------ ------------------------------------------- -----------------------
  `projects`               `slug` unique                               Detail route lookup

  `projects`               `(published, featured, display_order)`      Homepage featured list

  `projects`               `(category_id, published)`                  Category filtering

  `projects`               `created_at`                                Sorting and pagination

  `project_features`       `(project_id, display_order)`               Ordered project detail

  `project_technologies`   `(technology_id)`                           Reverse technology
                                                                       lookup

  `technologies`           `category`                                  Technology category
                                                                       filtering

  `experiences`            `(profile_id, published, display_order)`    Public experience list

  `skills`                 `(category_id, published, display_order)`   Skills grouping

  `education`              `(profile_id, published, display_order)`    Education list

  `contact_messages`       `(status, created_at)`                      Admin inbox

  `contact_messages`       `created_at`                                Recent messages

  `media_assets`           `(project_id, display_order)`               Project gallery

  `media_assets`           `(visibility, media_type)`                  Media management
  --------------------------------------------------------------------------------------------

Do not add indexes speculatively to every column. Review actual query
plans and usage as the application grows.

For full-text search across project title and description, consider a
PostgreSQL `tsvector` generated column and GIN index later. The initial
implementation can use a bounded search query or a dedicated search
service if the content volume remains small.

------------------------------------------------------------------------

## 10. Seed data plan

Seed the database with categories, technologies, skills, and verified
portfolio content.

### 10.1 Project categories

-   Software Engineering
-   Full-Stack Development
-   Mobile Application Development
-   FinTech and AI
-   Embedded Systems and IoT
-   Automation and Integration
-   Networking and Infrastructure
-   Enterprise IT Solutions

### 10.2 Initial project records

The following are proposed content records. Confirm the actual status,
scope, personal contribution, dates, and technology list before
publishing.

  -----------------------------------------------------------------------
  Project           Suggested         Suggested status  Demo
                    category                            
  ----------------- ----------------- ----------------- -----------------
  AutoDoc           Mobile            Confirm           Interactive
  Diagnostics       Application       implementation    
  Interface         Development       status            

  RegiPay           Full-Stack        Confirm           Interactive
                    Development       implementation    
                                      status            

  KSJI Connect      Automation and    Confirm           Interactive
                    Integration       implementation    
                                      status            

  Konta / ForeSight FinTech and AI    In progress, if   Interactive
                                      still accurate    

  Enterprise        Networking and    Simulation / case Interactive
  Network           Infrastructure    study             
  Monitoring                                            

  Huawei Enterprise Enterprise IT     Professional case Interactive
  IT Solutions      Solutions         studies           architecture
                                                        viewer
  -----------------------------------------------------------------------

Use a separate project record for a substantial, independently
describable implementation. Use `Experience` records for internships and
employment. Use case-study records only where there is a meaningful
technical contribution and permission to publish.

### 10.3 Technology seed examples

Potential technology records include:

-   React
-   React Native
-   TypeScript
-   JavaScript
-   Flutter
-   Node.js
-   Express.js
-   NestJS
-   PostgreSQL
-   Supabase
-   Prisma
-   Python
-   Expo
-   Zustand
-   Redux
-   Paystack
-   Airtable
-   LibreNMS
-   SolarWinds
-   VLAN
-   DHCP
-   DNS
-   MPLS
-   GPON
-   Bluetooth
-   Wi-Fi

Only attach technologies to a project when they were actually used in
that project. Distinguish technologies personally implemented from
technologies encountered or discussed in a professional environment.

### 10.4 Experience seed examples

Potential records:

-   Huawei Technologies Ghana --- National Service / Enterprise IT and
    solution engagement.
-   Vobiss Solutions Limited --- Internship, November--December 2023.
-   Vobiss Solutions Limited --- Internship, September--November 2024.
-   Rainbow IT --- IT Support Internship, September--October 2023.

Confirm exact titles, dates, responsibilities, and public wording before
insertion.

### 10.5 Education seed examples

-   Kwame Nkrumah University of Science and Technology --- BSc Computer
    Engineering, First Class Honours, January 2022--September 2025.
-   St. Augustine's College --- WASSCE, General Science, September
    2018--October 2021.

------------------------------------------------------------------------

## 11. Access control and Supabase security

The recommended initial model is backend-only access to application
tables.

### 11.1 Browser access

The browser may:

-   Read public data through the Express API.
-   Submit a contact message through the Express API.
-   Sign in to Supabase Auth for the administrator workflow.
-   Upload media only through a protected backend endpoint.

The browser must not:

-   Connect to PostgreSQL using a database password.
-   Use the service-role key.
-   Query admin tables directly with elevated privileges.
-   Read contact messages directly.
-   Publish or modify projects without backend authorization.

### 11.2 Row Level Security

Enable RLS on application tables as defense in depth, especially if the
Supabase Data API is enabled.

For a backend-only Prisma connection using a privileged database role,
RLS behavior depends on the database role and connection configuration.
A privileged role may bypass RLS. Therefore:

-   Keep privileged database credentials server-side.
-   Enforce authorization in Express.
-   Restrict exposed schemas and Data API grants.
-   Do not assume that enabling RLS alone protects queries made by a
    privileged backend role.
-   If the application later uses Supabase client queries directly from
    the browser, create and test explicit RLS policies for anonymous,
    authenticated, and administrator roles.

### 11.3 Administrator provisioning

1.  Create the administrator identity through Supabase Auth.
2.  Obtain the Auth user UUID through a trusted administrative process.
3.  Insert a matching `admin_profiles` record.
4.  Verify the access token on every protected API request.
5.  Look up the active admin record server-side.
6.  Reject users without an active admin record.

There should be no public admin registration endpoint.

------------------------------------------------------------------------

## 12. Migration and deployment workflow

Use Prisma migrations as the schema-change history.

Typical local workflow:

``` bash
# Validate the Prisma schema
pnpm --filter api exec prisma validate

# Generate Prisma Client
pnpm --filter api exec prisma generate

# Create and apply a development migration
pnpm --filter api exec prisma migrate dev --name init_portfolio

# Seed development data
pnpm --filter api exec prisma db seed
```

Production deployment:

``` bash
# Apply already-reviewed migrations
pnpm --filter api exec prisma migrate deploy
```

Use the direct database connection for migrations where required by
Supabase and the runtime connection URL for application queries. Verify
the correct connection mode for the selected Supabase plan and Prisma
version.

Never use `prisma db push` as the normal production migration process.
Do not reset a production database to resolve migration drift. Back up
important data and review destructive migrations before deployment.

------------------------------------------------------------------------

## 13. Backup, retention, and recovery

-   Use the backup and point-in-time recovery capabilities available on
    the selected Supabase plan.
-   Back up storage objects separately where required; database backups
    do not necessarily restore object contents.
-   Define a contact-message retention policy.
-   Test restoration into a non-production environment.
-   Keep migration files in version control.
-   Record manual production changes and reconcile them with migrations.
-   Avoid storing unnecessary personal data.

------------------------------------------------------------------------

## 14. Future schema extensions

Do not implement these until a real requirement exists.

### 14.1 Blog

Potential tables:

-   `articles`
-   `article_categories`
-   `article_tags`
-   `article_tag_assignments`

### 14.2 Project updates / changelog

Potential table:

-   `project_updates`

Could record milestone descriptions and dates for projects that evolve
over time.

### 14.3 Project links

If projects require multiple repositories, documentation links, videos,
and external resources, add:

-   `project_links`

Fields could include project ID, label, URL, link type, and display
order.

### 14.4 General media relationships

If media must attach to multiple entity types, consider explicit join
tables such as:

-   `profile_media`
-   `experience_media`
-   `education_media`

Avoid a generic polymorphic `(entity_type, entity_id)` relation if
database-level foreign-key integrity is required.

### 14.5 Analytics

If privacy-conscious first-party analytics become necessary, define a
separate, minimal analytics model and retention policy. Do not store
detailed visitor tracking in the contact or project tables.

------------------------------------------------------------------------

## 15. Definition of done

The initial database implementation is complete when:

-   All core tables and enums are represented in the Prisma schema.
-   Prisma validation and client generation succeed.
-   Initial migrations apply successfully to a development database.
-   Foreign keys, unique constraints, and indexes are present.
-   Seed scripts create categories and verified sample content.
-   Public API queries return published content only.
-   Draft and private content cannot be retrieved through public
    endpoints.
-   Contact messages are inaccessible to anonymous read requests.
-   Admin authorization is checked by the backend.
-   Storage metadata and object deletion behavior are consistent.
-   Date, publication, and media invariants are validated.
-   A staging migration has been tested before production deployment.
-   Backup and recovery procedures are documented.

------------------------------------------------------------------------

## 16. Related documents

-   `system-architecture.md` --- overall system, frontend, backend, PWA,
    and deployment design.
-   `api-specification.md` --- request and response contracts.
-   `security-architecture.md` --- detailed access-control and security
    model.
-   `implementation-roadmap.md` --- delivery phases.
-   `tasks.md` --- granular implementation and verification tasks.
