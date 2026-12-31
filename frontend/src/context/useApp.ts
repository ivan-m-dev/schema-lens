import { createContext, useContext } from 'react'
import type { Decisions, Review, ReviewSummary, User } from '../types'

export interface AppActions {
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  createReview: (input: { name: string; dbml: string }) => Promise<Review>
  listReviews: () => Promise<ReviewSummary[]>
  getReview: (id: string) => Promise<Review>
  applyDecisions: (id: string, decisions: Decisions) => Promise<Review>
  retryAnalysis: (id: string) => Promise<Review>
  deleteReview: (id: string) => Promise<void>
  saveDraft: (reviewId: string, decisions: Decisions) => void
}

export interface AppContextValue extends AppActions {
  user: User | null
  drafts: Record<string, Decisions>
  /** Another object after every change of the reviews: a sign for an open list to reload. */
  reviewsVersion: object
}

export const AppContext = createContext<AppContextValue | null>(null)

export function useApp() {
  const value = useContext(AppContext)
  if (!value) throw new Error('useApp works only inside AppProvider')
  return value
}
