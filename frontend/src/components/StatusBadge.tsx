import type { ReviewStatus } from '../types'
import styles from './StatusBadge.module.css'

const LABELS: Record<ReviewStatus, string> = {
  awaiting_decisions: 'Awaiting decisions',
  completed: 'Completed',
}

interface StatusBadgeProps {
  status: ReviewStatus
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return <span className={`${styles.badge} ${styles[status]}`}>{LABELS[status]}</span>
}
