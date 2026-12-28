# SchemaLens

*AI review for DBML schemas*

SchemaLens reviews a database schema written in DBML. Rule-based checks and an LLM find problems and propose patches, and the user accepts or rejects each one. It is a learning prototype built during an AI prototyping mini-course.

## Documents

This repository is the source of truth for the project.

| Document                                        | Content                                            |
| ----------------------------------------------- | -------------------------------------------------- |
| [Project Overview](docs/01-project-overview.md) | Scope, tech stack, architecture, key decisions     |
| [SRS](docs/02-srs.md)                           | Requirements, data model, API, acceptance criteria |

There are no client documents or proposal: the project has no external client.

## Environment

- AWS, region `eu-central-1` (Frankfurt).
- Daily work uses an IAM user, not root. The AWS CLI and Terraform get temporary credentials through `aws login --profile schemalens`.
- Cost control: a monthly AWS budget of 30 USD with email alerts.
- Infrastructure is defined with Terraform and added in a later step.
- Secrets and Terraform state are not committed.
