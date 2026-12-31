import type { Decisions, Review } from '../types'
import { ApiError } from '../utils/apiError'
import { EXAMPLE_SCHEMA } from '../utils/exampleSchema'
import { applyPatches, exampleFindings } from './exampleFindings'
import { defaultReviewName } from './schemaCheck'

// Stands in for the backend. AppContext calls it now and will call the API instead.

/** One review or one retry. It stays after the review is deleted, so the daily limit does too. */
export interface Run {
  userId: string
  at: string
}

const ANALYSIS_MS = 2500
const RUNS_PER_DAY = 10

export const waitForAnalysis = () => new Promise((resolve) => setTimeout(resolve, ANALYSIS_MS))

export function checkDailyLimit(runs: Run[], userId: string) {
  // ISO dates are in UTC, as the limit is
  const today = new Date().toISOString().slice(0, 10)
  const used = runs.filter((run) => run.userId === userId && run.at.startsWith(today)).length
  if (used >= RUNS_PER_DAY) {
    throw new ApiError(429, 'daily_limit', 'You can run 10 reviews per day.')
  }
}

const withoutTrailingSpace = (text: string) => text.replace(/[^\S\n]+$/gm, '').trimEnd()

/** Findings are known only for the example. Any other schema gets none. */
export function buildReview(
  userId: string,
  input: { name: string; dbml: string },
  tables: string[],
): Review {
  const id = crypto.randomUUID()
  const createdAt = new Date().toISOString()
  const isExample = withoutTrailingSpace(input.dbml) === EXAMPLE_SCHEMA
  const review: Review = {
    id,
    userId,
    name: input.name.trim().slice(0, 100) || defaultReviewName(tables),
    originalDbml: input.dbml,
    status: 'awaiting_decisions',
    aiStatus: 'ok',
    tableCount: tables.length,
    createdAt,
    findings: isExample ? exampleFindings(id) : [],
  }

  return isExample
    ? review
    : { ...review, status: 'completed', resultDbml: input.dbml, completedAt: createdAt }
}

export function completeReview(review: Review, decisions: Decisions): Review {
  if (review.status === 'completed') {
    throw new ApiError(409, 'already_completed', 'The review is already completed.')
  }

  const accepted: string[] = []
  const findings = review.findings.map((finding) => {
    if (!finding.patch) return finding
    const isAccepted = decisions[finding.patch.id] === 'accepted'
    if (isAccepted) accepted.push(finding.patch.id)
    const state = isAccepted ? ('accepted' as const) : ('rejected' as const)
    return { ...finding, patch: { ...finding.patch, state } }
  })

  return {
    ...review,
    findings,
    status: 'completed',
    resultDbml: applyPatches(review.id, review.originalDbml, accepted),
    completedAt: new Date().toISOString(),
  }
}

export function checkRetry(review: Review) {
  if (review.status === 'completed' || review.aiStatus !== 'failed') {
    throw new ApiError(409, 'retry_not_allowed', 'AI analysis cannot be started again.')
  }
}

/** Adds the AI findings. The rule findings keep their ids, so decisions about them stay. */
export function addAiFindings(review: Review): Review {
  return { ...review, aiStatus: 'ok', findings: exampleFindings(review.id) }
}
