import { useEffect, useRef, useState } from 'react'
import { Navigate, useParams } from 'react-router'
import { Page } from '../../components/Page'
import { useApp } from '../../context/useApp'
import type { Review } from '../../types'
import { ApiError } from '../../utils/apiError'
import { NotFoundPage } from '../NotFound/NotFoundPage'
import { AwaitingReview } from './AwaitingReview'
import { CompletedReview } from './CompletedReview'
import { NoFindingsReview } from './NoFindingsReview'

export function ReviewPage() {
  const { id = '' } = useParams()
  return <LoadedReview key={id} id={id} />
}

function LoadedReview({ id }: { id: string }) {
  const { getReview, reviewsVersion } = useApp()
  const [review, setReview] = useState<Review | 'missing' | 'deleted' | null>(null)

  useEffect(() => {
    let current = true
    const load = async () => {
      try {
        const loaded = await getReview(id)
        if (current) setReview(loaded)
      } catch (error) {
        if (!(error instanceof ApiError && error.code === 'not_found')) throw error
        const wasShown = (shown: typeof review) => shown !== null && shown !== 'missing'
        if (current) setReview((shown) => (wasShown(shown) ? 'deleted' : 'missing'))
      }
    }
    void load()
    return () => {
      current = false
    }
  }, [id, getReview, reviewsVersion])

  if (review === 'missing') return <NotFoundPage />
  if (review === 'deleted') return <Navigate to="/reviews" replace state={{ afterDeletion: true }} />

  return (
    <Page title={review?.name ?? 'Review'} wide>
      {review && <ReviewContent review={review} />}
    </Page>
  )
}

function ReviewContent({ review }: { review: Review }) {
  const stage = `${review.status} ${review.aiStatus}`
  const initialStage = useRef(stage)

  // Apply and Retry disappear after a click and take the focus with them
  useEffect(() => {
    const focusIsLost = document.activeElement === document.body
    if (stage !== initialStage.current && focusIsLost) document.querySelector('h1')?.focus()
  }, [stage])

  if (review.status === 'awaiting_decisions') return <AwaitingReview review={review} />
  if (review.findings.length === 0) return <NoFindingsReview review={review} />
  return <CompletedReview review={review} />
}
