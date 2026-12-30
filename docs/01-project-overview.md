# SchemaLens: Project Overview

*AI review for DBML schemas*

## 1. Overview

A web application that reviews database schemas written in DBML. The user pastes a schema, an AI agent finds design issues, explains them and proposes fixes. The user accepts or rejects each fix and gets a corrected schema.

## 2. Context

A prototype built for the AI prototyping mini-course. It goes through the full cycle: requirements, SRS, design, infrastructure, frontend, backend, integration, test, deploy. Submission target: **February 19, 2027**.

Goals:
- a working, deployed prototype;
- practice with AI agents (LangGraph, structured output, human-in-the-loop).

## 3. Problem

Schema design mistakes (missing keys or indexes, wrong types, broken normalization, inconsistent naming) are easy to miss and expensive to fix later. Manual review needs an experienced person and time. Rule-based linters catch formal issues but not those that depend on the meaning of the data.

## 4. Solution

A review that combines two layers:
- **deterministic rules** for formal checks (fast, repeatable);
- **an LLM agent** for semantic checks that need domain understanding.

Fixes are structured patches that code applies as targeted text edits, so the LLM never rewrites the whole schema and the user's comments and formatting are kept. After each patch the schema is re-parsed and checked.

**Happy path:**
1. Sign in.
2. Paste DBML and start a review.
3. Read findings and proposed patches.
4. Accept or reject each patch.
5. Apply, then copy or download the corrected DBML.
6. The review is saved in "My reviews".

## 5. Users and roles

One role: **User** (a developer or data modeler). Each user sees only their own reviews. Demo accounts are seeded; there is no public sign-up.

## 6. Scope

### 6.1 MVP

| Module         | Functions                                                                                                                                                                               |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Authentication | Email and password sign-in, sign-out, seeded accounts                                                                                                                                   |
| Schema input   | Paste DBML, parse with the official parser, show syntax errors                                                                                                                          |
| Lint engine    | Missing primary key; foreign key without index; duplicate index; inconsistent naming; float used for money                                                                              |
| AI analysis    | Normalization issues, enum candidates, missing unique constraints and audit columns, likely foreign keys without a ref; each finding has category, severity and rationale               |
| Patches        | Types: add_index, remove_index, add_constraint, change_type, rename, add_column, add_ref, add_enum. Each patch is checked (apply, re-parse and type-specific checks) before it is shown |
| Patch review   | Accept or reject per patch; accepted patches are applied by code; the result is re-parsed                                                                                               |
| Result         | Before/after DBML text diff, copy and download                                                                                                                                          |
| My reviews     | List, open and delete own past reviews                                                                                                                                                  |

A spinner is shown while the review runs.

### 6.2 Nice-to-have (in priority order)

1. CI/CD with GitHub Actions (lint and tests on PR, then deploy)
2. Python evaluation harness: schemas with injected defects, precision and recall per category
3. Live progress of agent steps (polling first, SSE later)
4. Before/after ER diagram
5. Schema Health Score
6. Target dialect selection (MVP assumes PostgreSQL)
7. Chat with the schema
8. GitHub Action that comments on pull requests changing `.dbml` files

### 6.3 Out of scope

- Public sign-up, password recovery, social login
- Admin panel, additional roles, team collaboration
- Connecting to live databases, data profiling
- Migration generation
- Input formats other than DBML

## 7. Non-functional requirements

Numeric values are initial targets and will be verified during testing.

| Area        | Requirement                                                                                                                                                   |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Performance | A review of a schema up to 50 tables finishes within 90 s                                                                                                     |
| Limits      | Max 50 tables or 100 KB per schema; max 10 reviews per user per day                                                                                           |
| Security    | Passwords hashed (argon2); server-side ownership checks; input validation; ORM for application data, no hand-written SQL; no secrets in code or in the client |
| Privacy     | The UI states that schemas are sent to an external LLM provider; do not submit confidential schemas                                                           |
| Reliability | If the LLM call fails, lint findings are still shown with a clear error and a retry option                                                                    |
| Transport   | HTTPS                                                                                                                                                         |
| Cost        | AWS Budget alarm at 30 USD per month; spending limit set at the LLM provider                                                                                  |

## 8. Tech stack

| Technology                            | Why                                                                                                                        |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| React, TypeScript, Vite, React Router | Required shape of the course frontend step; familiar                                                                       |
| NestJS                                | Structured TypeScript backend with validation and rate limiting support                                                    |
| LangGraph.js                          | Explicit agent graph with state and a pause for user review; a learning goal                                               |
| `@dbml/parse`                         | Official open-source DBML parser; small, and element positions allow targeted text edits that keep comments and formatting |
| LLM: Anthropic Claude API             | Supports structured output; can be replaced through the LangChain model interface                                          |
| PostgreSQL                            | Reliable relational storage for users, reviews, findings and patches                                                       |
| Prisma                                | Mature ORM with typed queries                                                                                              |
| Docker Compose, Caddy                 | One command to run all services; Caddy serves the frontend, proxies `/api` and handles HTTPS                               |
| AWS EC2, Terraform                    | Required infrastructure-as-code step with the smallest setup                                                               |

## 9. High-level architecture

```
Browser
   │ HTTPS
   ▼
EC2 instance (Docker Compose)
   ├── Caddy ──── React static files
   │      └─ /api ──► NestJS ──► LLM API
   └── PostgreSQL ◄──── │
```

**Agent graph:** parse → lint → analyze → suggest → check patches → *pause for user* → apply → validate.

- If a proposed patch fails the check, the error goes back to the LLM (max 2 retries), then the patch is dropped.
- If accepted patches conflict with each other, the conflicting patch is skipped and reported.

**API style:** plain request/response. One request starts a review and returns findings and patches; a second sends the user's decisions and returns the corrected DBML.

**Main entities:** User, Review (original DBML, result DBML, status), Finding, Patch (pending / accepted / rejected / skipped).

## 10. Key decisions and simplifications

| Decision                                                                                                                                     | What it replaces in a real product                                    |
| -------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| One EC2 instance with Docker Compose                                                                                                         | ECS or similar, load balancer, managed database                       |
| PostgreSQL in a container with a volume, no backups                                                                                          | Amazon RDS with backups                                               |
| Manual deploy (`git pull`, `docker compose up -d --build`)                                                                                   | CI/CD pipeline                                                        |
| Secrets in an `.env` file on the server, not in git                                                                                          | AWS Secrets Manager or Parameter Store                                |
| Free DuckDNS subdomain with automatic certificate                                                                                            | Own domain                                                            |
| Terraform code is committed (`.tf` files, `.terraform.lock.hcl`); the state file stays local and is not committed, as it can contain secrets | Remote state in S3 with locking                                       |
| Seeded accounts only                                                                                                                         | Registration and account management                                   |
| Spinner instead of live progress                                                                                                             | Streaming progress                                                    |
| One repository for frontend, backend, infra and docs                                                                                         | Not a simplification: the course prompts expect both folders together |

## 11. Assumptions and open questions

| Assumption or question                                                        | Working decision                                                                           |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Which AWS region?                                                             | eu-central-1 (Frankfurt)                                                                   |
| Which LLM model?                                                              | Start with a mid-tier model; compare on sample schemas                                     |
| Which SQL dialect do recommendations target?                                  | PostgreSQL                                                                                 |
| Test data                                                                     | Only public or self-written sample schemas; no work code or client data                    |
| Course platform shows deadlines of 26.12.2027, the invitation says 19.02.2027 | Plan for 19.02.2027; confirm with organizers                                               |
| Is authentication required by the course?                                     | Not stated explicitly; a minimal version is included for ownership checks and cost control |

## 12. Risks

| Risk                                                                            | Mitigation                                                                                                    |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Infrastructure takes too long                                                   | Deploy a "hello world" to EC2 early                                                                           |
| LLM suggests wrong or noisy fixes                                               | Patch check, user approval, sample schemas with known issues                                                  |
| Unexpected costs                                                                | Budget alarm, provider spending limit, rate limit, `terraform destroy` after the course                       |
| `@dbml/parse` is sparsely documented and most patch types are custom text edits | All patch types tried on a test schema with version 13.1.1; pin the version and cover patches with unit tests |
