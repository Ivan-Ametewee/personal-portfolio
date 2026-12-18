

# Personal Portfolio Website — Project Content and Portfolio Data

**Document:** `project-content.md`  
**Status:** Initial content inventory and proposed publication copy  
**Version:** 1.0  
**Purpose:** Define the professional content, project descriptions, experience records and supporting information displayed on the portfolio.

---

## 1. Purpose

This document defines the initial content to populate the portfolio.

It serves three purposes:

1. Provide approved draft copy for public portfolio pages.
2. Identify projects and professional experiences suitable for publication.
3. Guide the creation of database seed records and future admin content.

The portfolio must communicate actual technical contributions accurately.

### 1.1 Content principles

- Distinguish completed projects from prototypes, concepts and simulations.
- Distinguish individual contributions from team contributions.
- Do not claim technologies were used in a project unless they were actually used.
- Do not invent project dates, users, revenue, performance figures or business outcomes.
- Do not expose private customer, employer or organizational information.
- Use concise descriptions on project cards and more detailed explanations on project pages.
- Prefer screenshots, diagrams and demonstrations that can be shared publicly.
- Review every project entry before publishing it.

### 1.2 Content status labels

Use these editorial labels while preparing content:

| Label | Meaning |
|---|---|
| Verified | Supported by available project or professional records |
| Draft | Proposed wording requiring owner review |
| Needs confirmation | A specific detail must be verified |
| Approved | Reviewed and ready for publication |
| Published | Available on the public portfolio |
| Archived | Retained internally but no longer displayed publicly |

These are editorial workflow labels. Do not assume they are database enum values unless the database schema explicitly defines them.

---

## 2. Portfolio identity

### 2.1 Name

**Ivan Seyram Ametewee**

### 2.2 Professional headline

Proposed:

> Computer Engineer | Software Developer | Enterprise IT & Networking Enthusiast

Alternative:

> Software Developer and Computer Engineer building practical solutions across web, mobile and enterprise technology.

Choose one primary headline for the homepage. The longer description can be used on the About page.

### 2.3 Short professional introduction

Proposed draft:

> I am a First Class Computer Engineering graduate from Kwame Nkrumah University of Science and Technology (KNUST), with interests and practical experience across software development, mobile applications, computer networking and enterprise IT solutions.
>
> I enjoy translating technical problems into practical solutions, building applications and exploring how software and infrastructure can improve everyday processes. My experience includes developing web and mobile applications, working with relational databases and REST APIs, supporting network operations, and participating in enterprise technology demonstrations and proof-of-concept activities.

**Review required:** Confirm that the wording reflects the professional direction you want the portfolio to emphasize.

### 2.4 About section

Proposed draft:

> My background combines computer engineering, software development and enterprise technology.
>
> I have worked on projects involving web application development, mobile application development, payment integration, workflow automation and vehicle diagnostics. These experiences have helped me develop an understanding of application architecture, APIs, databases, user workflows and software problem-solving.
>
> Alongside software development, I have gained exposure to enterprise networking and IT solutions through professional experience, including network monitoring, IP infrastructure operations, technical product demonstrations and proof-of-concept activities.
>
> I am interested in building reliable, useful technology and continuously developing my skills across software engineering, cloud technologies and enterprise systems.

---

## 3. Featured project catalogue

The following projects are candidates for the portfolio.

The initial recommended featured projects are:

1. AutoDoc.
2. RegiPay.
3. KSJI Connect.
4. ForeSight.

Other projects can appear in the wider catalogue or under a separate academic and professional experience section.

### 3.1 AutoDoc — Vehicle Diagnostics Interface

**Suggested slug:** `autodoc-diagnostics`  
**Category:** Mobile Development  
**Project type:** Academic / Engineering Project  
**Status:** Needs confirmation before publication  
**Featured:** Yes  
**Technologies supported by project records:** React Native, TypeScript

#### Short tagline

> A mobile vehicle diagnostics application designed to read OBD-II fault codes, monitor vehicle data and support vehicle-condition assessment.

#### Project overview

AutoDoc is a mobile vehicle diagnostics application concept developed around the OBD-II vehicle diagnostics interface.

The application is intended to help users retrieve diagnostic information from compatible vehicles and make that information easier to understand through a mobile interface.

It focuses on fault-code interpretation, live vehicle data and features intended to improve transparency when evaluating used vehicles.

#### Problem statement

Vehicle buyers and owners may lack an accessible way to interpret diagnostic information about a vehicle. Understanding fault codes and vehicle operating data often requires specialized equipment or technical knowledge.

#### Proposed solution

AutoDoc provides a mobile interface for retrieving and presenting diagnostic information from a compatible OBD-II adapter.

The application is designed around a set of vehicle diagnostics workflows, including:

- Retrieving diagnostic trouble codes.
- Displaying explanations of detected fault codes.
- Monitoring selected live vehicle parameters.
- Supporting odometer-related anomaly assessment.
- Providing a history of previous diagnostic sessions.

#### Planned or documented feature areas

| Feature | Description |
|---|---|
| Vehicle connection | Connect to a compatible OBD-II adapter |
| Diagnostic scan | Retrieve and display diagnostic trouble codes |
| Fault-code interpretation | Explain detected codes in a readable format |
| Live data | Display selected vehicle parameters |
| Odometer assessment | Support detection of suspicious odometer readings |
| Diagnostic history | Retain previous diagnostic sessions |
| Demo mode | Allow exploration without a physical vehicle connection |

#### My contribution

Proposed wording:

> Worked on the design and development of a mobile vehicle diagnostics application using React Native and TypeScript. Contributed to the application structure and diagnostic workflows for reading vehicle fault codes, presenting live vehicle information and supporting odometer-related anomaly assessment.

**Review required:** Confirm which features were fully implemented, which were prototypes, and which remained planned.

#### Technical stack

- React Native
- TypeScript
- Expo / Expo Router, if confirmed for the published implementation
- OBD-II communication
- Bluetooth or Wi-Fi connectivity, where implemented

#### Demo presentation

Recommended: an interactive simulated vehicle diagnostics dashboard.

Possible screens:

1. Vehicle connection screen.
2. Diagnostic scan screen.
3. Fault-code results.
4. Live vehicle data.
5. Diagnostic history.

**Safety requirement:** Use synthetic vehicle data. Do not connect the public demo to a real vehicle or issue vehicle-control commands.

#### Suggested project media

- Main dashboard screenshot.
- Diagnostic scan screen.
- Sample fault-code results.
- Live data screen.
- Application architecture diagram.

---

### 3.2 RegiPay — Event Registration and Payment Application

**Suggested slug:** `regipay-event-registration`  
**Category:** Web Development  
**Project type:** Personal / Software Development Project  
**Status:** Needs confirmation before publication  
**Featured:** Yes  
**Technologies:** React, JavaScript, Node.js, Express.js, Prisma, Supabase PostgreSQL, Paystack

#### Short tagline

> A web-based event registration application with payment initiation, payment verification and database-backed participant management.

#### Project overview

RegiPay is a web application designed to manage event registration and payment processing.

It integrates a React frontend with an Express backend and a Supabase PostgreSQL database accessed through Prisma.

The application uses Paystack to initiate and verify payments. Registration is completed only after successful payment verification.

#### Problem statement

Event registration workflows often require organizers to collect participant details, confirm payments and maintain an accurate list of registered participants.

When registration and payment confirmation are handled separately, organizers may have difficulty identifying which participants have completed payment.

#### Solution

RegiPay combines participant registration with payment verification.

The backend verifies payment status before creating the corresponding paid registration record. An administrative interface provides visibility into successful registrations.

#### Implemented workflow

1. A participant opens the registration page.
2. The participant enters the required registration information.
3. The application initiates payment through the backend.
4. The participant completes the payment process through Paystack.
5. The application verifies the transaction.
6. Registration is completed only after successful verification.
7. An administrator can view paid participants.

#### Key features

- Participant registration form.
- Backend payment initiation.
- Paystack payment integration.
- Payment verification.
- Database-backed registration records.
- Payment-status handling.
- Administrative view of paid participants.

#### My contribution

Proposed wording:

> Developed a web-based event registration and payment application using React and Node.js. Integrated Paystack payment initiation and verification, implemented a registration workflow that completes only after successful payment, and used Prisma with Supabase PostgreSQL for persistent records and administrative participant management.

#### Technical architecture

```mermaid
flowchart LR
    User[Participant]
    Frontend[React Frontend]
    Backend[Express API]
    Paystack[Paystack]
    Database[(Supabase PostgreSQL)]
    Admin[Admin Dashboard]

    User --> Frontend
    Frontend --> Backend
    Backend --> Paystack
    Paystack --> Backend
    Backend --> Database
    Admin --> Backend
```

#### Suggested project media

- Registration page.
- Payment initiation screen.
- Payment success page.
- Payment failure or verification screen.
- Admin paid-participants dashboard.
- Application architecture diagram.

#### Demo presentation

Recommended: a simulated registration and payment workflow.

The demo should:

- Use synthetic participant information.
- Simulate payment success and failure.
- Show how registration status changes.
- Display a simulated administrator view.

**Safety requirement:** Do not use live payment credentials or initiate real charges from the portfolio demo.

---

### 3.3 KSJI Connect — Member Communication Automation

**Suggested slug:** `ksji-connect-automation`  
**Category:** Automation / Software Development  
**Project type:** Automation Project  
**Status:** Needs confirmation before publication  
**Featured:** Yes  
**Technologies:** Python, Airtable, SMS Gateway

#### Short tagline

> An automated member communication workflow for birthday greetings and payment appreciation messages.

#### Project overview

KSJI Connect is an automation workflow designed to improve routine communication with members of an organization.

It connects member records stored in Airtable to an SMS gateway, enabling automated birthday greetings and payment appreciation messages.

The workflow reduces the need to manually check member records and compose repetitive messages.

#### Problem statement

Organizations with recurring membership communication needs may spend time manually tracking birthdays, payments and member contact information.

This can lead to missed greetings, delayed acknowledgements and repetitive administrative work.

#### Solution

KSJI Connect uses a centralized member database and an SMS gateway to automate selected communication workflows.

The system checks member records and sends messages according to configured conditions.

#### Key features

- Member information stored in Airtable.
- Birthday record monitoring.
- Automated birthday greetings.
- Payment appreciation messages.
- SMS gateway integration.
- Scheduled execution through Windows Task Scheduler.

#### My contribution

Proposed wording:

> Designed and implemented an automated member communication workflow using Python, Airtable and an SMS gateway. Connected member records to automated birthday greetings and payment appreciation messages, reducing repetitive communication tasks for the organization.

#### Technical workflow

```mermaid
flowchart TD
    Airtable[(Airtable Member Records)]
    Scheduler[Windows Task Scheduler]
    Script[Python Automation]
    Gateway[Android SMS Gateway]
    Recipient[Member Phone]

    Scheduler --> Script
    Script --> Airtable
    Airtable --> Script
    Script --> Gateway
    Gateway --> Recipient
```

#### Suggested project media

- Workflow architecture diagram.
- Sample Airtable member-record structure using synthetic data.
- Example birthday message.
- Example payment appreciation message.
- Automation execution log with personal information removed.

#### Demo presentation

Recommended: an interactive workflow simulator.

A visitor should be able to:

1. Select a fictional member.
2. Trigger a simulated birthday condition.
3. Preview the message.
4. View the simulated SMS delivery step.

**Safety requirement:** Never send messages to real phone numbers from the public demo.

---

### 3.4 ForeSight — AI Financial Co-pilot

**Suggested slug:** `foresight-financial-copilot`  
**Category:** FinTech / AI / Software Development  
**Project type:** Product in Development  
**Status:** In Development — confirm before publication  
**Featured:** Yes  
**Technologies:** Flutter, Dart, NestJS, TypeScript, PostgreSQL, Prisma, Supabase Auth, AI model integration

#### Short tagline

> An AI-assisted financial co-pilot designed to help small businesses understand their transactions, cash position and financial activity.

#### Project overview

ForeSight is a financial co-pilot concept designed for small businesses.

It aims to help business owners maintain a unified record of financial activity and understand what those records mean through natural-language questions.

The platform combines a structured financial ledger with an AI assistant that interprets user questions and presents explanations grounded in recorded business data.

#### Problem statement

Small businesses may record sales, expenses, stock purchases, customer debts and repayments across different channels.

When these records are fragmented, business owners may struggle to understand their actual cash position, outstanding debts and the reasons their available cash changes.

#### Proposed solution

ForeSight brings business financial records into one structured ledger and provides an AI assistant that can explain financial activity using verified application data.

For example:

> I sold GH₵2,400 this week. Why am I still short of cash?

The assistant should retrieve relevant recorded transactions and explain the difference between sales, expenses, outstanding customer credit and available cash.

It must distinguish confirmed facts from estimates or incomplete information.

#### Core feature areas

**1. Unified business ledger**

- Record sales.
- Record expenses.
- Record stock purchases.
- Track customer credit.
- Track repayments.
- Record cash, Mobile Money and bank transactions.
- Separate business transactions from owner withdrawals.
- Support offline transaction capture and synchronization.

**2. AI business analyst**

- Answer natural-language questions.
- Explain changes in cash position.
- Summarize expenses.
- Identify outstanding customer balances.
- Explain financial figures using supporting records.
- Distinguish verified values from estimates.
- Identify when available records are insufficient to answer confidently.

**3. Financial insights and reporting**

Proposed direction:

- Cash movement summaries.
- Income and expense analysis.
- Receivables and payables visibility.
- Business performance summaries.
- Forecasting and trend analysis as later capabilities.

#### My contribution

Draft wording:

> Developing ForeSight, an AI-assisted financial co-pilot for small businesses. The product combines a structured financial ledger with an AI analysis layer designed to answer business questions using verified transaction records. The work includes backend architecture, financial data modelling, API development and the design of AI-assisted workflows.

#### Technical architecture

```mermaid
flowchart TD
    User[Business Owner]
    App[Flutter Application]
    API[NestJS Backend]
    Accounting[Accounting and Business Logic]
    DB[(PostgreSQL)]
    AI[AI Orchestration Layer]
    Model[Language Model]

    User --> App
    App --> API
    API --> Accounting
    Accounting --> DB
    API --> AI
    AI --> Accounting
    AI --> Model
    Model --> AI
    AI --> API
    API --> App
```

#### Demo presentation

Recommended: a simulated small-business dashboard.

The demo should include:

- Synthetic sales and expense records.
- Cash and Mobile Money balances.
- Customer credit records.
- A sample business question.
- An AI-generated explanation grounded in the demo's synthetic records.

Clearly identify the assistant's response as a demonstration. Do not present generated estimates as verified accounting facts.

#### Publication note

ForeSight is an evolving product. Its public description must reflect the actual implementation status at the time of publication. Do not describe planned features as completed features.

---

### 3.5 FocusFlow — Productivity Application

**Suggested slug:** `focusflow-productivity`  
**Category:** Mobile Development  
**Project type:** Personal / Academic Project  
**Status:** Needs confirmation  
**Featured:** No  
**Technologies:** Flutter, Dart

#### Short tagline

> A productivity application for organizing activities, deadlines and notifications.

#### Project overview

FocusFlow is a productivity application developed with Flutter and Dart.

The application focuses on helping users organize activities, track deadlines and receive notifications related to their tasks.

#### Key feature areas

- Activity tracking.
- Deadline management.
- Notifications.
- Productivity-focused interface.

#### My contribution

Draft wording:

> Built a Flutter and Dart productivity application focused on activity tracking, deadline management and notifications.

#### Suggested media

- Main dashboard.
- Activity list.
- Deadline view.
- Notification interface.

**Review required:** Confirm which functionality was implemented and whether the project is suitable for public demonstration.

---

### 3.6 BookIt! — Event Management Team Project

**Suggested slug:** `bookit-event-management`  
**Category:** Web Development  
**Project type:** Academic Team Project  
**Status:** Needs confirmation  
**Featured:** No  
**Technologies:** Confirm actual project stack before publishing.

#### Short tagline

> A collaborative web-based event management project developed using software engineering practices.

#### Project overview

BookIt! was a team-based web application project focused on event management.

The project involved requirements gathering, system design, development planning, collaboration and testing.

#### My contribution

Draft wording:

> Collaborated with a development team on a web-based event management project. Contributed to requirements gathering, system design, development planning and testing while applying software engineering and team collaboration practices.

#### Suggested media

- Application screenshots.
- Requirements or use-case diagram.
- System architecture diagram.
- Selected UI screens.

**Review required:** Add the actual technology stack, implemented features and your specific development contribution before publication.

---

### 3.7 Enterprise Network Monitoring

**Suggested slug:** `enterprise-network-monitoring`  
**Category:** Networking / Infrastructure  
**Project type:** Professional Experience / Demonstration  
**Status:** Proposed portfolio demonstration  
**Featured:** No

#### Short tagline

> A simulated enterprise network monitoring experience demonstrating infrastructure visibility and network operations concepts.

#### Project overview

This portfolio entry can demonstrate knowledge of enterprise network monitoring and infrastructure operations.

It should be presented as a simulation or technical demonstration unless there is a separate, independently publishable implementation.

#### Topics suitable for presentation

- Network topology.
- Device availability.
- Interface status.
- Bandwidth utilization.
- Network alerts.
- Monitoring dashboards.
- VLAN concepts.
- Routing and switching.
- DHCP and DNS.
- IP addressing.

#### Relevant professional exposure

Experience with network monitoring tools and IP infrastructure operations includes:

- LibreNMS.
- SolarWinds.
- VLANs.
- Routing and switching.
- DHCP and DNS.
- IP addressing.

#### Demo presentation

Use a synthetic network topology with fictional devices and addresses.

Do not expose actual employer network diagrams, IP addresses, device names, configurations or customer infrastructure.

---

### 3.8 Huawei Enterprise IT Solutions

**Suggested slug:** `enterprise-it-solutions`  
**Category:** Enterprise IT / Technology Solutions  
**Project type:** Professional Case Studies  
**Status:** Needs confidentiality review  
**Featured:** Consider featuring after review

#### Short tagline

> Enterprise technology demonstrations and proof-of-concept activities across IT infrastructure, networking, intelligent collaboration and security solutions.

#### Overview

Professional experience at Huawei Ghana has involved technical product demonstrations, proof-of-concept activities and customer engagement across enterprise IT and networking solutions.

The work includes explaining technical capabilities, demonstrating product value and supporting solution discussions with customers and internal teams.

#### Solution areas

| Area | Description |
|---|---|
| Enterprise servers and storage | Enterprise computing and storage solutions |
| Network access and switching | Network access points and switches |
| Intelligent collaboration | Huawei IdeaHub and collaboration solutions |
| Smart security | CCTV and surveillance solutions |
| Infrastructure solutions | Enterprise IT architecture and infrastructure discussions |

#### Professional contribution

Proposed wording:

> Support enterprise IT solution engagement through product demonstrations, technical presentations, proof-of-concept activities and customer discussions. Explain solution capabilities across enterprise servers and storage, networking, intelligent collaboration and security technologies, while supporting technical proposals and solution planning.

#### Demonstration and engagement examples

Potential content includes:

- IdeaHub S3 product launch.
- Ishmael Yamson & Associates roundtable.
- National ICT Week celebration.
- Esri User Conference — West Africa 2026.

Only publish event photographs, names, customer references and materials where publication is permitted.

#### Proof-of-concept experience

The portfolio may mention participation in more than 15 proof-of-concept activities, subject to confirmation of the final count and permission to publish.

A documented customer engagement involved converting a booth visitor's interest into a purchase order for three access points and one switch, followed by deployment-related follow-up.

If published, present this as a professional contribution and avoid identifying the customer without permission.

#### Case-study presentation

Use a generic structure:

1. Customer context, anonymized where necessary.
2. Technology area.
3. Business or technical requirement.
4. Demonstrated solution.
5. My contribution.
6. Outcome, only where confirmed and publishable.

Do not disclose confidential customer information, internal pricing, network diagrams or non-public deployment details.

---

## 4. Professional experience content

The following records are intended for the portfolio's Experience section.

### 4.1 Huawei Ghana Representative Office

**Organization:** Huawei Ghana Representative Office  
**Suggested role title:** Enterprise IT Product Manager  
**Employment type:** National Service  
**Period:** November 2025 – Present  
**Location:** Accra, Ghana  
**Status:** Current

**Description draft:**

> Support enterprise IT product and solution engagement through technical demonstrations, proof-of-concept activities, customer discussions and solution presentations. Work across enterprise infrastructure, storage, networking, intelligent collaboration and security solutions.

**Potential achievements and responsibilities:**

- Support technical product demonstrations and solution presentations.
- Participate in proof-of-concept activities.
- Explain enterprise IT and networking product capabilities.
- Support customer engagement and technical discussions.
- Contribute to technical proposals and solution planning.
- Follow up on selected customer engagements and deployment activities.

**Review required:** Confirm the official designation and exact public wording of responsibilities.

### 4.2 Vobiss Solutions Limited — IP Unit

**Organization:** Vobiss Solutions Limited  
**Role:** Intern — IP Unit  
**Employment type:** Internship  
**Period:** September 2024 – November 2024  
**Location:** Cantonments, Accra, Ghana

**Description draft:**

> Supported IP infrastructure operations and gained practical exposure to network deployment, troubleshooting, routing and switching activities.

**Relevant topics:**

- IP networking.
- VLANs.
- Routing and switching.
- Network infrastructure.
- Network monitoring.

### 4.3 Vobiss Solutions Limited — IP Unit and NOC

**Organization:** Vobiss Solutions Limited  
**Role:** Intern — IP Unit and Network Operations Centre  
**Employment type:** Internship  
**Period:** November 2023 – December 2023  
**Location:** Cantonments, Accra, Ghana

**Description draft:**

> Assisted with day-to-day network operations and monitoring activities within the IP Unit and Network Operations Centre.

**Relevant topics:**

- Network monitoring.
- Incident monitoring and troubleshooting.
- IP infrastructure.
- LibreNMS and SolarWinds exposure.

### 4.4 Rainbow IT

**Organization:** Rainbow IT  
**Role:** IT Support Intern  
**Employment type:** Internship  
**Period:** September 2023 – October 2023  
**Location:** Spintex, Accra, Ghana

**Description draft:**

> Assisted with personal computer troubleshooting, hardware and software diagnostics, maintenance and technical support.

---

## 5. Education

### 5.1 Kwame Nkrumah University of Science and Technology

| Field | Value |
|---|---|
| Institution | Kwame Nkrumah University of Science and Technology |
| Qualification | BSc. |
| Field of study | Computer Engineering |
| Grade | First Class Honours |
| Location | Kumasi, Ghana |
| Start date | January 2022 |
| End date | September 2025 |

**Description:**

> Completed a Bachelor of Science degree in Computer Engineering, with academic exposure to software engineering, database systems, data structures and algorithms, operating systems, computer networks and embedded systems.

### 5.2 St. Augustine's College

| Field | Value |
|---|---|
| Institution | St. Augustine's College |
| Qualification | WASSCE |
| Field of study | General Science |
| Location | Cape Coast, Ghana |
| Start date | September 2018 |
| End date | October 2021 |

---

## 6. Technical skills catalogue

The following is a proposed skills inventory. Only publish proficiency ratings after reviewing them.

### 6.1 Programming languages

- Python
- JavaScript
- TypeScript
- Dart
- Java
- C
- C++

### 6.2 Frontend development

- React
- HTML5
- CSS3
- Responsive UI development

### 6.3 Backend development

- Node.js
- Express.js
- REST API development
- NestJS

### 6.4 Mobile development

- Flutter
- React Native
- Expo

### 6.5 Databases and data technologies

- PostgreSQL
- Supabase
- Prisma ORM
- Airtable
- Relational database design

### 6.6 Networking and infrastructure

- IP networking
- VLANs
- Routing and switching
- DHCP
- DNS
- IP addressing
- Network monitoring
- LibreNMS
- SolarWinds
- Enterprise networking fundamentals

### 6.7 Embedded systems

- Arduino
- Microcontrollers
- Sensors
- Embedded C
- Digital electronics

### 6.8 Tools and development practices

- Git
- GitHub
- Visual Studio Code
- Android Studio
- MATLAB
- Arduino IDE
- Debugging and testing
- REST API integration
- Technical documentation
- Agile collaboration

### 6.9 Cloud and enterprise technology

- AWS Cloud Foundations
- AWS Cloud Operations
- AWS Cloud Architecture
- AWS Cloud Security
- Enterprise IT solutions
- Enterprise networking solutions

**Important:** These are candidate skills, not automatically verified proficiency ratings. The admin interface should allow skill categories and proficiency labels to be maintained independently.

---

## 7. Certifications and professional training

Candidate records based on available CV information:

| Certification / Training | Issuing organization |
|---|---|
| Oracle Java Foundations | Oracle |
| Oracle Java Programming | Oracle |
| AWS Academy Cloud Foundations | AWS Academy |
| AWS Academy Cloud Architecting | AWS Academy |
| AWS Academy Cloud Operations | AWS Academy |
| AWS Academy Cloud Security Foundations | AWS Academy |
| AWS Academy Machine Learning for Natural Language Processing | AWS Academy |
| Cisco Networking Basics | Cisco |
| HCSA-Presales-IT | Huawei |
| HCSA-Presales-IdeaHub (Distribution) | Huawei |
| HCSA-Presales-Storage (Distribution) | Huawei |
| Python for Beginners | SoloLearn |
| Introduction to C++ | SoloLearn |

**Review required:** Verify the exact certificate names, issuing organizations, issue dates and credential URLs against the certificates before publishing.

Do not invent credential IDs or expiry dates.

---

## 8. Recommended homepage content

The homepage should prioritize a concise professional introduction and a small number of meaningful projects.

### 8.1 Hero section

Suggested headline:

> Building practical solutions through software, engineering and technology.

Suggested supporting text:

> I'm Ivan Seyram Ametewee, a Computer Engineer and software developer interested in building useful applications and exploring the intersection of software engineering, enterprise IT and networking.

Suggested primary action:

**Explore My Projects**

Suggested secondary action:

**Get In Touch**

### 8.2 Featured projects

Recommended initial order:

1. AutoDoc.
2. RegiPay.
3. KSJI Connect.
4. ForeSight.

The order can change depending on the role or audience the portfolio is targeting.

### 8.3 Skills preview

Display a small selection of relevant skills rather than the entire skills catalogue.

Suggested groups:

- Software Development.
- Mobile Development.
- Backend and Databases.
- Networking and Infrastructure.

### 8.4 Experience preview

Show the current Huawei experience first, followed by Vobiss Solutions and Rainbow IT.

### 8.5 Contact call-to-action

Suggested text:

> Have a project, opportunity or technical challenge in mind? I'd be glad to connect and discuss how I can contribute.

---

## 9. Project media requirements

Each project should have a consistent set of media assets.

| Media | Purpose | Recommended |
|---|---|---|
| Thumbnail | Project card | Required |
| Hero image | Project detail page | Recommended |
| Screenshots | Show actual application interfaces | Recommended |
| Architecture diagram | Explain system structure | Recommended |
| Demo preview | Introduce an interactive demonstration | Optional |
| Video | Demonstrate workflows | Optional |

### 9.1 Image guidelines

- Prefer WebP or AVIF where supported.
- Use consistent thumbnail dimensions.
- Keep text inside screenshots readable.
- Use meaningful alternative text.
- Avoid exposing credentials or personal information.
- Do not use generic stock images as substitutes for actual project evidence.
- Do not publish customer or employer materials without permission.

### 9.2 Suggested asset organization

```text
project-media/
├── autodoc/
│   ├── thumbnail.webp
│   ├── hero.webp
│   ├── dashboard.webp
│   └── architecture.png
│
├── regipay/
│   ├── thumbnail.webp
│   ├── registration.webp
│   ├── payment-success.webp
│   └── admin-dashboard.webp
│
├── ksji-connect/
│   ├── thumbnail.webp
│   ├── workflow.png
│   └── sample-message.webp
│
├── foresight/
│   ├── thumbnail.webp
│   ├── dashboard.webp
│   ├── ledger.webp
│   └── architecture.png
│
└── enterprise-it-solutions/
    ├── thumbnail.webp
    └── architecture.png
```

---

## 10. Mapping content to the database

The content should map to the existing database schema.

| Portfolio content | Database table |
|---|---|
| Professional identity | `profiles` |
| Technical skills | `skills` |
| Employment and internships | `experience` |
| Academic background | `education` |
| Project catalogue | `projects` |
| Project technologies | `project_technologies` |
| Project screenshots and diagrams | `project_media` |
| Interactive demonstrations | `project_demos` |
| Professional training | `certifications` |
| Visitor messages | `contact_submissions` |
| Public site configuration | `site_settings` |

### 10.1 Project field mapping

Each project should use the following fields where applicable:

| Database field | Content |
|---|---|
| `title` | Project name |
| `slug` | URL-friendly project identifier |
| `tagline` | Short project description |
| `description` | Project overview |
| `problem_statement` | Problem being addressed |
| `solution` | Implemented or proposed solution |
| `category` | Project category |
| `project_type` | Academic, personal, professional, prototype, etc. |
| `status` | Actual project lifecycle status |
| `role` | Individual contribution |
| `start_date` | Confirmed start date |
| `end_date` | Confirmed completion date, if applicable |
| `is_featured` | Whether to highlight on the homepage |
| `display_order` | Display position |
| `thumbnail_url` | Project thumbnail |
| `live_url` | Public live application, if available |
| `repository_url` | Public source repository, if available |
| `case_study_url` | Public case study, if available |
| `demo_type` | Type of project demonstration |
| `demo_url` | Public demo URL, if available |

### 10.2 Project media mapping

Use `project_media` for:

- Project screenshots.
- Architecture diagrams.
- Demo preview images.
- Other supporting visuals.

Each media record should include:

- Project relationship.
- Media type.
- Storage URL or object path according to the API contract.
- Alternative text.
- Caption.
- Display order.

### 10.3 Project demo mapping

Use `project_demos` for interactive demonstrations.

Each record should include:

- Project relationship.
- Demo title.
- Description.
- Demo type.
- Demo URL or embed URL, where applicable.
- Safe configuration.
- Display order.
- Active status.

Do not store credentials or confidential information in demo configuration.

---

## 11. Suggested initial seed-data order

Populate the database in this order:

1. Profile.
2. Skills and skill categories.
3. Education.
4. Experience.
5. Certifications.
6. Projects.
7. Project technologies.
8. Project media.
9. Project demos.
10. Site settings.

Do not seed contact submissions with fabricated visitor messages.

### 11.1 Initial project records

| Project | Suggested category | Featured | Publication status |
|---|---|---:|---|
| AutoDoc | Mobile Development | Yes | Needs review |
| RegiPay | Web Development | Yes | Needs review |
| KSJI Connect | Automation | Yes | Needs review |
| ForeSight | FinTech / AI | Yes | In development; review |
| FocusFlow | Mobile Development | No | Needs review |
| BookIt! | Web Development | No | Needs review |
| Enterprise Network Monitoring | Networking | No | Simulation / review |
| Huawei Enterprise IT Solutions | Enterprise IT | No | Confidentiality review |

The values in this table are editorial recommendations, not necessarily the final database enum values.

---

## 12. Content approval checklist

Before publishing a project, verify:

- [ ] Project title and slug are correct.
- [ ] Project description reflects the actual implementation.
- [ ] Problem statement is accurate.
- [ ] Features are classified as implemented, planned or simulated.
- [ ] Personal contribution is clearly stated.
- [ ] Team contributions are not presented as individual work.
- [ ] Technology list is accurate.
- [ ] Project status is correct.
- [ ] Dates are confirmed.
- [ ] Screenshots belong to the project.
- [ ] Repository and demo links work.
- [ ] No credentials or secrets are visible.
- [ ] No confidential customer or employer information is exposed.
- [ ] The content is approved for public publication.

Before publishing the professional profile, verify:

- [ ] Name and professional headline.
- [ ] Biography.
- [ ] Current role and employment dates.
- [ ] Education and academic result.
- [ ] Professional links.
- [ ] Resume file.
- [ ] Public email and contact details.
- [ ] Certification names and credential links.

---

## 13. Future content improvements

The portfolio can grow beyond a basic project gallery.

Potential additions:

### 13.1 Technical articles

Publish articles explaining:

- How a payment verification workflow works.
- Designing a mobile OBD-II diagnostics application.
- Building an SMS automation workflow.
- Designing a financial ledger for small businesses.
- Network monitoring fundamentals.
- Lessons from enterprise IT proof-of-concept activities.

### 13.2 Detailed case studies

For selected projects, add:

1. Context.
2. Problem.
3. Requirements.
4. Architecture.
5. Technology choices.
6. Implementation.
7. Challenges.
8. Results.
9. Lessons learned.

### 13.3 Project comparison and exploration

Allow visitors to explore projects by:

- Technology.
- Project category.
- Development platform.
- Project type.
- Implementation status.

### 13.4 Demonstration library

Create a dedicated page for interactive demonstrations, allowing visitors to explore selected workflows without navigating away from the portfolio.

---

## 14. Final publishing principle

The portfolio should demonstrate both technical ability and professional judgment.

A smaller catalogue of well-documented, accurately represented projects is more valuable than a large catalogue containing exaggerated achievements or unfinished work presented as completed products.

Every public entry should make it easy for a visitor to understand:

- What problem was being addressed.
- What was built or demonstrated.
- Which technologies were used.
- What the portfolio owner personally contributed.
- What evidence is available to support the description.

