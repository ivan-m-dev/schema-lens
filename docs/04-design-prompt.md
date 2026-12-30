# SchemaLens: design generation prompt

## 1. Target Design Generation Tool

Claude Design. Generate high-fidelity desktop screens (1440 px wide). Start with artboard 1 only and wait for feedback before the others.

## 2. Project Overview

SchemaLens reviews database schemas written in DBML. The user pastes a schema, rule-based checks and an LLM find design problems, explain them and propose patches. The user accepts or rejects each patch, applies the accepted ones and gets a corrected schema. It is a developer tool for developers and data modelers: one role, _User_, who sees only their own reviews.

## 3. SRS (UI-relevant extract of docs/02-srs.md)

### Pages

| Page | Route | Content |
|---|---|---|
| Sign in | /login | Email, password, error message |
| New review | /reviews/new | DBML editor, "Load example" button, privacy notice, "Review" button, spinner |
| Review | /reviews/:id | Status, DBML panel with highlighted lines, findings and patches, result |
| My reviews | /reviews | Table of own reviews |
| Not found | any other | Message and link to My reviews |

After sign-in the user lands on New review. There is no registration and no password recovery.

### Behaviour

- Sign in: a wrong email or password shows one generic message.
- New review: syntax errors are shown with line and column. Messages also exist for: more than 50 tables, more than 100 KB, a schema without tables, the limit of 10 reviews per day. A notice says the schema is sent to an external LLM provider.
- Review, before applying: the submitted DBML is read-only with line numbers on the left; findings are on the right, ordered by severity. Lines with findings are marked by severity; selecting a finding highlights its line.
- A finding shows severity (High, Medium, Low), source (rule or AI), category (keys, indexes, naming, types, normalization, constraints), line, explanation and, if present, a patch preview. Some findings have no patch.
- The user accepts or rejects each patch; "Accept all" and "Reject all" exist. "Apply" opens a confirmation dialog; undecided patches count as rejected.
- Review, after applying: read-only. A before/after text diff replaces the DBML panel, with "Copy" and "Download .dbml". Patches are marked accepted, rejected or skipped; a skipped patch shows the reason.
- If AI analysis fails, the rule findings stay, an error is shown and "Retry AI analysis" is offered (only before applying).
- A review without patches is completed immediately. A review can also have no findings.
- Review status: "Awaiting decisions" or "Completed".
- My reviews: newest first; columns date, number of tables, number of findings, status. An empty list links to New review.

## 4. Rules for using the Prompt Example

The Prompt Example in section 5 is included unmodified, as the course requires. It describes a much larger enterprise system. **Where it conflicts with sections 2, 3, 4 or 6, those sections win.** Use it only as guidance for visual quality, consistency and reusable components.

### Values for the placeholders

| Placeholder | Value |
|---|---|
| PLATFORM_NAME | SchemaLens |
| PLATFORM_DOMAIN_TYPE | developer tool for database schema review |
| Primary color | Blueprint blue #1D4F91 |
| Accent color | Blueprint tint #E3ECF7 (selected line, status badge) |
| Status colors | Success #16A34A, Warning #D97706, Danger #DC2626, Info #64748B |
| Base / Surface / Borders | #F8FAFC / #FFFFFF / #E2E8F0 |
| Text | #0F172A, secondary #64748B |
| Font | Inter; JetBrains Mono for DBML and diffs |
| Grid | 12 columns; two equal panes on the Review page |
| Layout type | Top bar only, no sidebar: logo, "New review", "My reviews", user email, "Sign out" |

Theme: light only. Minimal and flat: no gradients, no decorative illustrations.

Severity badges: High = text #991B1B on #FEE2E2; Medium = #92400E on #FEF3C7; Low = #334155 on #F1F5F9.

### Do not design

- Public verification, QR input, admin / operator / end-user dashboards, KPI cards, audit log, entity CRUD, timelines
- Sidebar, role badges, global search, notifications, breadcrumbs
- Password recovery, SSO, registration, 403 page
- Table search, filtering, sorting and pagination
- Confirmation dialogs other than "Apply"

### Components

AppHeader, CodePanel, FindingCard, SeverityBadge, StatusBadge, DiffView, ConfirmModal, DataTable, ErrorBanner, EmptyState, Spinner, Button, TextField.

## 5. Prompt Example

```text
Enterprise UI Design Prompt
Generate a complete, high-fidelity enterprise-grade UI design system and full multi-page web application interface for a [PLATFORM_NAME]. This is a [PLATFORM_DOMAIN_TYPE] system (e.g. healthcare / finance / logistics / compliance / identity / supply chain / SaaS operations platform) designed for high-trust, audit-heavy, role-based enterprise environments. The interface must feel like a combination of:

Stripe Dashboard-level clarity
AWS Console-level complexity
Regulated enterprise compliance systems
It must prioritize:

Security
Traceability
Structured data management
Operational clarity
Strict visual hierarchy
Global Design System
Primary Color: [PRIMARY_COLOR_NAME] • #[PRIMARY_HEX] Accent Color: [ACCENT_COLOR_NAME] • #[ACCENT_HEX] Status Colors: Success: #[HEX] Warning: #[HEX] Danger: #[HEX] Info (optional): #[HEX]

Background System
Base: #[HEX]
Surface: #FFFFFF
Borders: subtle gray (#E2E8F0 or equivalent)
Typography
Font: [FONT_NAME]
Style: modern, highly readable, enterprise sans-serif
Headings: bold, high contrast
Body: neutral gray hierarchy
Metadata: muted secondary tone
Grid System
[12-column enterprise grid / modular layout / hybrid grid system]

UI Style Rules
Enterprise SaaS aesthetic
Data-heavy interface
Minimal decoration
Strict alignment system
Reusable components only
High-density information layout where needed
Global Layout System
Layout Type: [LAYOUT_TYPE]
Example: sidebar + topbar / top navigation / hybrid console layout
Navigation
Role-based sidebar navigation
Modules depend on user role (Admin / Operator / Public / Manager / etc.)
Active state indicators required
Optional logo: [PLATFORM_NAME]
Top Header
Page title + breadcrumbs
Global search
Notifications / system status
User profile / role badge
Main Workspace
Modular block-based structure
Data-dense but readable layout
Supports dashboards, tables, forms, workflows
Reusable Component System (Mandatory)
All pages must use shared components:

DataTable (sorting / filtering / pagination / search)
FilterBar
StatusBadge (multiple lifecycle states)
KPI Card
Modal (confirmation / destructive actions)
FormSystem (validated inputs)
Timeline (audit / history / lifecycle tracking)
Entity Detail Panel
Rule: Never create unique UI patterns if a reusable component exists.

Global UX / System Rules
All data changes require confirmation modal
All actions must be audit-logged (if applicable)
Every entity has lifecycle states
Tables must support:
Search
Filtering
Sorting
Pagination
Role-based access control UI must be visible where relevant
System must feel secure, structured, and compliance-oriented
Application Modules / Pages
Define a full multi-page system:

1. Public Verification (No Auth)
   Centered verification interface
   UUID / ID search or QR input
   Result card:
   Entity metadata
   Ownership / status
   Lifecycle timeline (audit trail)
   States:
   Empty
   Invalid input
   Valid result
2. Auth System
   Login (email/password or SSO)
   Password recovery
   Minimal enterprise UI
3. Admin Dashboard
   Block 1: KPI Overview Cards
   [METRIC_1]
   [METRIC_2]
   [METRIC_3]
   [METRIC_4]
   Block 2: Management Table
   Entity lifecycle tracking
   Status-based rows
   Row actions (view / edit / revoke / etc.)
   Block 3: Creation / Management Panel
   Structured form system
   Right-side list or preview panel
   Optional split layout
4. Operator / Manufacturer Dashboard
   Inventory / batch / production management
   Structured tables
   Creation workflow panel
   Lifecycle tracking per entity
5. End-User / Service Dashboard
   User-owned assets / items / records
   Status tracking
   Simple workflow actions (view / submit / request)
6. Audit Log / System Trace View
   Enterprise audit interface
   Timestamped event log
   Entity type
   Actor role
   Transaction ID
   Expandable descriptions
   Must feel like a compliance-grade system tracing console
7. Entity Management Module
   Full CRUD system
   Role-based actions
   Lifecycle states
   Batch or bulk operations
8. Detail Pages (Generic Template)
   Each entity must have:

Summary card
Metadata panel
Full history timeline
Linked entities
Action panel 9. Error States
404 Not Found
403 Forbidden
Invalid ID / Token
Must match enterprise aesthetic (not playful)
Interaction Design
Include:

Hover states
Loading skeletons
Inline validation
Modal confirmations
Expandable rows
Contextual tooltips
Enterprise Security UX Rules
Destructive actions require confirmation modal
Sensitive actions require explicit acknowledgment
All operations appear traceable
Role-based UI restrictions must be visible
System must feel regulated and audited
Final Output Goal
The result must represent a complete enterprise SaaS platform UI system, not a single screen. It should be:

Production-grade
Scalable to many domains
Reusable as a design generator template
Structured like real-world regulated software systems
```

## 6. Screens to generate

1. **Review, awaiting decisions** (main screen, generate first and make it the most complete): title row with status badge and counts per severity; "Accept all", "Reject all", "Apply patches"; DBML panel; all findings from the sample below. Show one finding selected with its line highlighted, one patch accepted, one rejected, the rest undecided, and a patch preview as a small diff.
2. Review: Apply confirmation dialog with the number of accepted, rejected and undecided patches.
3. Review, completed: diff, Copy, Download .dbml, one skipped patch with its reason.
4. Review: AI analysis failed, only rule findings, "Retry AI analysis".
5. Review: no findings.
6. Sign in, including the error message.
7. New review: empty and filled editor, spinner while reviewing, syntax error with line and column.
8. My reviews: with rows and empty.
9. Not found.

### Sample data (use it on every screen)

```dbml
Table users {
  id int [pk]
  email varchar
  fullName varchar
  created_at timestamp
}

Table orders {
  id int
  user_id int
  total float
  status varchar
  shipping_address varchar
  created_at timestamp
}

Ref: orders.user_id > users.id
```

| Severity | Source | Category | Finding | Line | Patch |
|---|---|---|---|---|---|
| High | rule | keys | orders has no primary key | 8 | add_constraint: primary key on id |
| High | rule | types | orders.total stores money as float | 11 | change_type: float -> decimal(12,2) |
| Medium | rule | indexes | Foreign key orders.user_id has no index | 17 | add_index on orders(user_id) |
| Medium | AI | constraints | users.email should be unique | 3 | add_constraint: unique on email |
| Low | AI | types | orders.status is an enum candidate | 12 | add_enum order_status |
| Low | rule | naming | users.fullName breaks the snake_case style | 4 | rename: fullName -> full_name |
| Low | AI | normalization | orders.shipping_address may belong to a separate addresses table | 13 | none (advisory) |
