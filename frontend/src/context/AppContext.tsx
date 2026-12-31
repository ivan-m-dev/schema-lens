import { type ReactNode, type RefObject, useEffect, useMemo, useReducer, useRef } from 'react'
import {
  addAiFindings,
  buildReview,
  checkDailyLimit,
  checkRetry,
  completeReview,
  waitForAnalysis,
} from '../mocks/reviewMock'
import { checkSchema } from '../mocks/schemaCheck'
import { createSeed, USERS } from '../mocks/seed'
import { ApiError } from '../utils/apiError'
import { type AppAction, type AppState, appReducer, isAppState } from './appState'
import { type AppActions, AppContext, type AppContextValue } from './useApp'
import { useSessionStorage } from './useSessionStorage'

const STORAGE_KEY = 'schemalens-v2'

export function AppProvider({ children }: { children: ReactNode }) {
  const { load, save } = useSessionStorage(STORAGE_KEY, isAppState, createSeed)
  const [state, dispatch] = useReducer(appReducer, undefined, load)
  const latestRef = useRef(state)

  useEffect(() => save(state), [save, state])

  // Back can bring a page from the browser cache as it was, for example before sign-out
  useEffect(() => {
    const restore = (event: PageTransitionEvent) => {
      if (!event.persisted) return
      latestRef.current = load()
      dispatch({ type: 'restored', state: latestRef.current })
    }
    window.addEventListener('pageshow', restore)
    return () => window.removeEventListener('pageshow', restore)
  }, [load])

  const actions = useActions(latestRef, dispatch)

  const value = useMemo((): AppContextValue => {
    const account = USERS.find(({ id }) => id === state.userId)
    const user = account ? { id: account.id, email: account.email } : null
    return { ...actions, user, drafts: state.drafts, reviewsVersion: state.reviews }
  }, [actions, state.userId, state.drafts, state.reviews])

  return <AppContext value={value}>{children}</AppContext>
}

/** An action can wait, and the state of its render is old by then, so it reads `latestRef`. */
function useActions(latestRef: RefObject<AppState>, dispatch: (action: AppAction) => void) {
  return useMemo((): AppActions => {
    const send = (action: AppAction) => {
      latestRef.current = appReducer(latestRef.current, action)
      dispatch(action)
    }

    const requireUser = () => {
      const { userId } = latestRef.current
      if (!userId) throw new ApiError(401, 'no_session', 'Sign in to continue.')
      return userId
    }

    // another user's review looks the same as a missing one (AUTH-7)
    const findReview = (id: string, userId: string) => {
      const review = latestRef.current.reviews.find((item) => item.id === id)
      if (review?.userId !== userId) throw new ApiError(404, 'not_found', 'The review does not exist.')
      return review
    }

    return {
      async login(email, password) {
        const wanted = email.trim().toLowerCase()
        const user = USERS.find((item) => item.email === wanted && item.password === password)
        if (!user) throw new ApiError(401, 'wrong_credentials', 'Wrong email or password.')
        send({ type: 'signedIn', userId: user.id })
      },

      async logout() {
        send({ type: 'signedOut' })
      },

      async createReview(input) {
        const userId = requireUser()
        const tables = checkSchema(input.dbml)
        checkDailyLimit(latestRef.current.runs, userId)
        await waitForAnalysis()
        const review = buildReview(userId, input, tables)
        checkDailyLimit(latestRef.current.runs, userId)
        send({ type: 'reviewCreated', review, run: { userId, at: review.createdAt } })
        return review
      },

      async listReviews() {
        const userId = requireUser()
        return latestRef.current.reviews
          .filter((review) => review.userId === userId)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          .map(({ id, name, status, tableCount, createdAt, findings }) => ({
            id,
            name,
            status,
            tableCount,
            createdAt,
            findingCount: findings.length,
          }))
      },

      async getReview(id) {
        return findReview(id, requireUser())
      },

      async applyDecisions(id, decisions) {
        const review = completeReview(findReview(id, requireUser()), decisions)
        send({ type: 'reviewCompleted', review })
        return review
      },

      async retryAnalysis(id) {
        const userId = requireUser()
        checkRetry(findReview(id, userId))
        checkDailyLimit(latestRef.current.runs, userId)
        await waitForAnalysis()
        // the review could have been completed in the meantime
        const current = findReview(id, userId)
        checkRetry(current)
        checkDailyLimit(latestRef.current.runs, userId)
        const review = addAiFindings(current)
        const run = { userId, at: new Date().toISOString() }
        send({ type: 'analysisRetried', review, run })
        return review
      },

      async deleteReview(id) {
        findReview(id, requireUser())
        send({ type: 'reviewDeleted', reviewId: id })
      },

      saveDraft(reviewId, decisions) {
        send({ type: 'draftSaved', reviewId, decisions })
      },
    }
  }, [latestRef, dispatch])
}
