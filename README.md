# SchemaLens

*AI review for DBML schemas*

SchemaLens reviews a database schema written in DBML. Rule-based checks and an LLM find problems and propose patches, and the user accepts or rejects each one. It is a learning prototype built during an AI prototyping mini-course.

## Documents

This repository is the source of truth for the project.

| Document                                        | Content                                            |
| ----------------------------------------------- | -------------------------------------------------- |
| [Project Overview](docs/01-project-overview.md) | Scope, tech stack, architecture, key decisions     |
| [SRS](docs/02-srs.md)                           | Requirements, data model, API, acceptance criteria |
| [Frontend check](docs/06-frontend-check.md)     | Manual test of the frontend: results and issues    |

There are no client documents or proposal: the project has no external client.

## Run the frontend

Node.js 22.22 or newer is required. From the root of the repository:

```bash
cd frontend && npm install && npm run dev
```

Open <http://localhost:5173> and sign in with a mock account:

| Email                | Password        | Reviews |
| -------------------- | --------------- | ------- |
| `demo@example.com`   | `demo-password` | 4       |
| `second@example.com` | `demo-password` | none    |

There is no backend yet. Data is kept in the browser tab (`sessionStorage`) and starts again in a new tab. Findings are prepared only for the schema behind "Load example"; any other valid schema gets no findings.

## Environment

- AWS, region `eu-central-1` (Frankfurt).
- Daily work uses an IAM user, not root. The AWS CLI and Terraform get temporary credentials through `aws login --profile schemalens`.
- Cost control: a monthly AWS budget of 30 USD with email alerts.
- Infrastructure is defined with Terraform and added in a later step.
- Secrets and Terraform state are not committed.
