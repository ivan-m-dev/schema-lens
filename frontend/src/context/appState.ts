import type { Run } from '../mocks/reviewMock'
import type { Decisions, Review } from '../types'

export interface AppState {
  userId: string | null
  reviews: Review[]
  /** Decisions that are not applied yet, by review id. */
  drafts: Record<string, Decisions>
  runs: Run[]
}

export type AppAction =
  | { type: 'signedIn'; userId: string }
  | { type: 'signedOut' }
  | { type: 'reviewCreated'; review: Review; run: Run }
  | { type: 'analysisRetried'; review: Review; run: Run }
  | { type: 'reviewCompleted'; review: Review }
  | { type: 'reviewDeleted'; reviewId: string }
  | { type: 'draftSaved'; reviewId: string; decisions: Decisions }
  | { type: 'restored'; state: AppState }

const replaceReview = (reviews: Review[], review: Review) =>
  reviews.map((other) => (other.id === review.id ? review : other))

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'signedIn':
      return { ...state, userId: action.userId }
    case 'signedOut':
      return { ...state, userId: null }
    case 'reviewCreated':
      return {
        ...state,
        reviews: [...state.reviews, action.review],
        runs: [...state.runs, action.run],
      }
    case 'analysisRetried':
      return {
        ...state,
        reviews: replaceReview(state.reviews, action.review),
        runs: [...state.runs, action.run],
      }
    case 'reviewCompleted':
      return { ...state, reviews: replaceReview(state.reviews, action.review) }
    case 'reviewDeleted': {
      const { [action.reviewId]: _deleted, ...drafts } = state.drafts
      return { ...state, drafts, reviews: state.reviews.filter(({ id }) => id !== action.reviewId) }
    }
    case 'draftSaved':
      return { ...state, drafts: { ...state.drafts, [action.reviewId]: action.decisions } }
    case 'restored':
      return action.state
  }
}

/** Checks only the outline: enough to notice data of another version or a broken entry. */
export function isAppState(value: unknown): value is AppState {
  if (typeof value !== 'object' || value === null) return false
  const state = value as Partial<AppState>
  return (
    (state.userId === null || typeof state.userId === 'string') &&
    Array.isArray(state.reviews) &&
    Array.isArray(state.runs) &&
    typeof state.drafts === 'object' &&
    state.drafts !== null
  )
}
