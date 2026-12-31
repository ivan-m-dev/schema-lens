// Field names follow section 6 of docs/02-srs.md in camelCase.

export type Severity = 'high' | 'medium' | 'low'
export type Category = 'keys' | 'indexes' | 'naming' | 'types' | 'normalization' | 'constraints'
export type PatchState = 'pending' | 'accepted' | 'rejected' | 'skipped'
export type ReviewStatus = 'awaiting_decisions' | 'completed'

export interface User {
  id: string
  email: string
}

export interface Patch {
  id: string
  /** One of the types in PAT-1, for example `add_index`. */
  type: string
  preview: string[]
  /** Lines of `originalDbml` that the patch replaces or adds text before. */
  lines: number[]
  state: PatchState
  skipReason?: string
}

export interface Finding {
  id: string
  source: 'rule' | 'ai'
  ruleId?: string
  category: Category
  severity: Severity
  /** Table or column, for example `orders.total`. */
  location: string
  /** Line in `originalDbml`, from 1. */
  line: number
  message: string
  rationale: string
  patch?: Patch
}

export interface Review {
  id: string
  userId: string
  name: string
  originalDbml: string
  resultDbml?: string
  status: ReviewStatus
  aiStatus: 'ok' | 'failed'
  tableCount: number
  createdAt: string
  completedAt?: string
  findings: Finding[]
}

export interface ReviewSummary extends Pick<
  Review,
  'id' | 'name' | 'status' | 'tableCount' | 'createdAt'
> {
  findingCount: number
}

/** Decisions by patch id. A patch that is not here is undecided. */
export type Decisions = Record<string, 'accepted' | 'rejected'>
