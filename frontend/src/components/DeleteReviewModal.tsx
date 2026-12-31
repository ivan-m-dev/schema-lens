import { useApp } from '../context/useApp'
import type { Review } from '../types'
import { ApiError } from '../utils/apiError'
import { formatDateTime } from '../utils/format'
import { ConfirmModal } from './ConfirmModal'
import styles from './DeleteReviewModal.module.css'

interface DeleteReviewModalProps {
  review: Pick<Review, 'id' | 'name' | 'createdAt'> | null
  onClose: () => void
  onDeleted?: () => void
}

export function DeleteReviewModal({ review, onClose, onDeleted }: DeleteReviewModalProps) {
  const { deleteReview } = useApp()

  const confirm = async () => {
    if (!review) return
    onClose()
    try {
      await deleteReview(review.id)
    } catch (error) {
      if (!(error instanceof ApiError && error.code === 'not_found')) throw error
    }
    onDeleted?.()
  }

  return (
    <ConfirmModal
      danger
      open={review !== null}
      title="Delete this review?"
      confirmLabel="Delete review"
      onConfirm={confirm}
      onClose={onClose}
    >
      {review && (
        <p className={styles.text}>
          <strong className={styles.name}>{review.name}</strong> from{' '}
          {formatDateTime(review.createdAt)} will be deleted with its schema, findings and result.
          This cannot be undone.
        </p>
      )}
    </ConfirmModal>
  )
}
