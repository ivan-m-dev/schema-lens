import { createContext, useContext } from 'react'
import type { Decisions, Review, User } from '../types'

/** The actions match section 7 of the SRS. When they fail, they throw `ApiError`. */
export interface AppActions {
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  createReview: (input: { name: string; dbml: string }) => Promise<Review>
  listReviews: () => Promise<Review[]>
  getReview: (id: string) => Promise<Review>
  applyDecisions: (id: string, decisions: Decisions) => Promise<Review>
  retryAnalysis: (id: string) => Promise<Review>
  /** Keeps accept and reject clicks until Apply. Not an API call. */
  saveDraft: (reviewId: string, decisions: Decisions) => void
}

export interface AppContextValue extends AppActions {
  user: User | null
  drafts: Record<string, Decisions>
}

export const AppContext = createContext<AppContextValue | null>(null)

export function useApp() {
  const value = useContext(AppContext)
  if (!value) throw new Error('useApp works only inside AppProvider')
  return value
}
