# SchemaLens: Software Requirement Specification (MVP)

## 1. Introduction

### 1.1 Purpose

Defines the MVP behaviour of SchemaLens, an AI review tool for DBML schemas. It is the input for design, frontend, backend and testing.

### 1.2 Terms

| Term     | Meaning                                                                          |
| -------- | -------------------------------------------------------------------------------- |
| Review   | One analysis of one submitted DBML schema, with its results                      |
| Finding  | A detected issue: source (rule or AI), category, severity, location, explanation |
| Patch    | A structured fix for a finding, applied to the DBML as a text edit               |
| Decision | The user's accept or reject for a patch                                          |

Finding categories: `keys`, `indexes`, `naming`, `types`, `normalization`, `constraints`.

### 1.3 Scope

In scope: the MVP modules below. Everything listed as Nice-to-have or Out of scope in the Project Overview is excluded.

## 2. Overall description

- **Users:** one role, _User_. At least two demo accounts are seeded, with passwords taken from environment variables; there is no registration.
- **Environment:** current desktop browsers; UI in English. Mobile layouts are not required.
- **Constraints:** one EC2 instance, Docker Compose, PostgreSQL, request/response API (no streaming).
- **Dependencies:** an LLM API with structured output (see **LLM**); `@dbml/parse` 13.1.1 (version pinned). Renaming a table and add_ref use library helpers, column rename uses the library reference lookup, the other patch types are custom text edits.
- **LLM:** accessed through the LangChain model interface; provider, model and API key are set by environment variables. Development starts on the Groq free tier (`openai/gpt-oss-120b`) as a temporary substitute for the Anthropic Claude API. The free tier limits tokens per minute, so AI analysis of a large schema can fail; AI-7 then applies. The provider for the demo is chosen after comparing results on sample schemas.
- **Target dialect:** recommendations assume PostgreSQL.
- **Input:** a single DBML document. Multi-file projects are not supported.
- **Data policy:** testing uses only public or self-written sample schemas; no work or client data.

## 3. Functional requirements

### 3.1 Authentication (AUTH)

| ID     | Requirement                                                                                |
| ------ | ------------------------------------------------------------------------------------------ |
| AUTH-1 | The user signs in with email and password                                                  |
| AUTH-2 | The session is kept in an HttpOnly, Secure, SameSite=Lax cookie and expires after 24 hours |
| AUTH-3 | The user can sign out                                                                      |
| AUTH-4 | A wrong email or password shows the same generic message                                   |
| AUTH-5 | Max 5 sign-in attempts per minute from one IP                                              |
| AUTH-6 | All pages and API endpoints except sign-in require a session                               |
| AUTH-7 | A user can access only their own reviews; another user's review returns "not found"        |

### 3.2 Schema input (INP)

| ID    | Requirement                                                                                                                                                                                                                                                                                          |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| INP-1 | The user pastes or types DBML in a text editor                                                                                                                                                                                                                                                       |
| INP-2 | A "Load example" button inserts a sample schema; it is shown only while the editor is empty                                                                                                                                                                                                          |
| INP-3 | On submit the server parses the DBML; syntax errors are shown with line and column, and no review is created                                                                                                                                                                                         |
| INP-4 | A schema over 50 tables or 100 KB is rejected with a message naming the limit                                                                                                                                                                                                                        |
| INP-5 | A schema without tables is rejected                                                                                                                                                                                                                                                                  |
| INP-6 | The page states that the schema is sent to an external LLM provider                                                                                                                                                                                                                                  |
| INP-7 | The user can enter an optional review name, up to 100 characters. If it is empty, the server builds it from the first two table names, plus the number of the other tables (for example, `users, orders +5`), cut to 100 characters. The name does not have to be unique and cannot be changed later |

### 3.3 Lint engine (LINT)

Rules run without the LLM. The same input gives the same findings. Columns and indexes injected from a `TablePartial` count as part of each table that uses it.

| ID     | Rule                      | Condition                                                                                                                                                       | Severity | Patch                                                                                        |
| ------ | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------- |
| LINT-1 | Missing primary key       | A table has no `pk` column and no `pk` index                                                                                                                    | High     | add_constraint (primary key on `id`), or add_column `id int [pk]` if there is no `id` column |
| LINT-2 | Foreign key without index | The referencing columns of a ref are not the leading columns of any index or primary key                                                                        | Medium   | add_index                                                                                    |
| LINT-3 | Duplicate index           | Two indexes of a table have the same columns in the same order                                                                                                  | Low      | remove_index                                                                                 |
| LINT-4 | Inconsistent naming       | A table or column name differs from the style used by most names (snake_case, camelCase, PascalCase); snake_case on a tie; single lowercase words fit any style | Low      | rename                                                                                       |
| LINT-5 | Float used for money      | A column of type float, real or double whose name contains price, amount, total, cost, balance, salary, fee or tax                                              | High     | change_type to `decimal(12,2)`                                                               |

Categories: LINT-1 `keys`; LINT-2 and LINT-3 `indexes`; LINT-4 `naming`; LINT-5 `types`.

### 3.4 AI analysis (AI)

| ID   | Requirement                                                                                                                             |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------- |
| AI-1 | The LLM analyses the parsed schema together with the lint findings and does not repeat them                                             |
| AI-2 | It reports: normalization issues, enum candidates, missing unique constraints, missing audit columns, likely foreign keys without a ref |
| AI-3 | Each finding has category, severity (high, medium, low), location, rationale and an optional patch                                      |
| AI-4 | The LLM output is validated against a JSON schema; findings that point to non-existing tables or columns are dropped                    |
| AI-5 | Normalization findings are advisory and have no patch                                                                                   |
| AI-6 | Text inside the schema (names, notes, comments) is treated as data, never as instructions                                               |
| AI-7 | If the LLM call fails or times out, the review keeps the lint findings, shows an error and offers "Retry AI analysis"                   |
| AI-8 | Retry is available only before decisions are applied; it adds AI findings and patches to the same review and keeps the rule findings    |

### 3.5 Patches (PAT)

| ID    | Requirement                                                                                                                                                                                                                                                |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PAT-1 | Types: add_index, remove_index, add_constraint, change_type, rename, add_column, add_ref, add_enum                                                                                                                                                         |
| PAT-2 | Before a patch is shown, it is applied alone to the original schema. The result must parse and pass the checks for its type, because the parser accepts some invalid designs: no second primary key, no duplicate index, matching column types for add_ref |
| PAT-3 | If an AI patch fails this check, the error is returned to the LLM (max 2 retries); then the patch is dropped and the finding stays                                                                                                                         |
| PAT-4 | A patch changes only the lines it needs; comments and formatting elsewhere stay unchanged (a comment on a removed line is removed with it)                                                                                                                 |
| PAT-5 | A rename also updates every ref and index that uses the old name                                                                                                                                                                                           |
| PAT-6 | add_enum creates the enum and changes the column type in one patch                                                                                                                                                                                         |
| PAT-7 | A patch to a `TablePartial` column changes every table that uses it; the preview lists those tables                                                                                                                                                        |

### 3.6 Patch review and result (REV)

| ID    | Requirement                                                                                                                                                                                                                                                                                                                              |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| REV-1 | Findings are listed by severity, each with its explanation and, if present, a preview of the patch                                                                                                                                                                                                                                       |
| REV-2 | The user accepts or rejects each patch; "Accept all" and "Reject all" are available                                                                                                                                                                                                                                                      |
| REV-3 | The "Apply" button shows the number of accepted patches ("Finish without patches" if there are none) and asks for confirmation; undecided patches count as rejected                                                                                                                                                                      |
| REV-4 | Accepted patches are applied one by one, renames last; the schema is parsed after each                                                                                                                                                                                                                                                   |
| REV-5 | A patch that no longer applies, breaks parsing or fails the PAT-2 checks is skipped, marked "skipped" and reported with the reason                                                                                                                                                                                                       |
| REV-6 | The result shows a before/after text diff with copy and download (`.dbml`)                                                                                                                                                                                                                                                               |
| REV-7 | Decisions are applied once; a completed review is read-only. Selecting a finding still shows its explanation and patch, and highlights the related lines in the diff                                                                                                                                                                     |
| REV-8 | A review with no patches is completed immediately if AI analysis succeeded                                                                                                                                                                                                                                                               |
| REV-9 | Before decisions are applied, the submitted DBML is shown read-only with line numbers next to the findings. Lines with findings are marked; selecting a finding highlights its line and scrolls to it. The DBML panel and the action buttons stay visible while the findings scroll. Line numbers come from the parser, not from the LLM |

### 3.7 My reviews (HIST)

| ID     | Requirement                                                                                                                                                                |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| HIST-1 | A list of own reviews, newest first: name, date, number of tables, number of findings, status                                                                              |
| HIST-2 | Selecting a row opens the review and restores its findings, decisions and result                                                                                           |
| HIST-3 | An empty list shows a link to start a review                                                                                                                               |
| HIST-4 | The user can delete an own review of any status from the list and from its page, after a confirmation. Its findings and patches are deleted with it; this cannot be undone |

## 4. Pages

| Page       | Route          | Content                                                                                                                                                    |
| ---------- | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sign in    | `/login`       | Email, password, error message                                                                                                                             |
| New review | `/reviews/new` | Name (optional), DBML editor, example button, privacy notice, "Review" button, spinner                                                                     |
| Review     | `/reviews/:id` | Name; status; DBML panel with highlighted lines; findings and patches with accept/reject; after applying, diff, skipped patches, copy and download; delete |
| My reviews | `/reviews`     | Table of reviews; delete                                                                                                                                   |
| Not found  | any other      | Message and link to My reviews                                                                                                                             |

After sign-in and on `/`, the user is taken to `/reviews/new`.

## 5. Main flow

1. The user signs in and opens New review.
2. The user pastes DBML and clicks "Review".
3. The system parses, lints, runs AI analysis, checks patches and saves the review.
4. The user reads findings and decides on patches.
5. The user clicks "Apply" and confirms.
6. The system applies accepted patches and shows the result.

Review status: `awaiting_decisions` → `completed`. A separate `ai_status` is `ok` or `failed`.

## 6. Data model

| Entity  | Fields                                                                                                                   |
| ------- | ------------------------------------------------------------------------------------------------------------------------ |
| User    | id, email (unique), password_hash, created_at                                                                            |
| Review  | id, user_id, name, original_dbml, result_dbml, status, ai_status, table_count, created_at, completed_at                  |
| Finding | id, review_id, source (rule, ai), rule_id, category, severity, location, line, message, rationale                        |
| Patch   | id, finding_id (unique), type, payload (JSON), preview, lines, state (pending, accepted, rejected, skipped), skip_reason |
| Run     | id, user_id, created_at                                                                                                  |

A review has many findings; a finding has zero or one patch. A run is one started analysis: a new review or a retry. The daily limit (NFR-2) counts runs, so they stay when a review is deleted.

## 7. API

| Method and path                        | Purpose                                                                                      |
| -------------------------------------- | -------------------------------------------------------------------------------------------- |
| POST `/api/auth/login`                 | Sign in                                                                                      |
| POST `/api/auth/logout`                | Sign out                                                                                     |
| GET `/api/auth/me`                     | Current user                                                                                 |
| POST `/api/reviews`                    | Submit DBML and an optional name, get the review with findings and patches                   |
| GET `/api/reviews`                     | List own reviews: name, date, status, number of tables and findings, without the schema text |
| GET `/api/reviews/:id`                 | Get one review                                                                               |
| POST `/api/reviews/:id/decisions`      | Send decisions, get the result                                                               |
| POST `/api/reviews/:id/retry-analysis` | Run AI analysis again (only if `ai_status` is failed and status is `awaiting_decisions`)     |
| DELETE `/api/reviews/:id`              | Delete an own review                                                                         |

Errors: 400 invalid input or DBML, 401 no session, 404 not found, 409 review already completed, 429 limit reached.

## 8. Non-functional requirements

| ID    | Requirement                                                                                                |
| ----- | ---------------------------------------------------------------------------------------------------------- |
| NFR-1 | A review of up to 50 tables finishes within 90 s; the LLM step times out before that                       |
| NFR-2 | Max 10 reviews per user per day (UTC), retries included; deleting a review does not give a run back        |
| NFR-3 | Passwords are hashed with argon2                                                                           |
| NFR-4 | All input is validated on the server; application data is accessed through Prisma without hand-written SQL |
| NFR-5 | Secrets exist only on the server and are not in git                                                        |
| NFR-6 | The site is served over HTTPS                                                                              |
| NFR-7 | AWS Budget alarm at 30 USD per month and a spending limit at the LLM provider (on a paid plan)             |

## 9. Acceptance criteria (happy path)

| ID   | Given                  | When                                              | Then                                                                                                 |
| ---- | ---------------------- | ------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| AC-1 | A seeded account       | The user signs in with valid credentials          | The New review page is available                                                                     |
| AC-2 | The example schema     | The user starts a review                          | Within 90 s there is at least one rule finding and one AI finding with a patch                       |
| AC-3 | A review with patches  | The user accepts some, rejects others and applies | The result contains only the accepted changes, parses without errors and keeps the original comments |
| AC-4 | A completed review     | The user views the result                         | The diff is shown; copy and download return the same DBML                                            |
| AC-5 | A completed review     | The user opens it from My reviews                 | Findings, decisions and result are the same                                                          |
| AC-6 | A second seeded user   | They open the first user's review URL             | "Not found" is shown                                                                                 |
| AC-7 | A review with findings | The user selects a finding                        | Its line is highlighted in the DBML panel                                                            |

## 10. Open items

- Choose the LLM provider and model for the demo after trying sample schemas. Start the comparison with Claude Haiku.
