import type { Severity } from '../types'
import styles from './SeverityBadge.module.css'

const LABELS: Record<Severity, string> = { high: 'High', medium: 'Medium', low: 'Low' }

interface SeverityBadgeProps {
  severity: Severity
  count?: number
}

export function SeverityBadge({ severity, count }: SeverityBadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[severity]}`}>
      {count === undefined ? LABELS[severity] : `${count} ${LABELS[severity]}`}
    </span>
  )
}
