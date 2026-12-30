import type { Severity } from '../types'
import { SEVERITY_LABELS } from '../utils/severity'
import styles from './SeverityBadge.module.css'

interface SeverityBadgeProps {
  severity: Severity
  count?: number
}

export function SeverityBadge({ severity, count }: SeverityBadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[severity]}`}>
      {count === undefined ? SEVERITY_LABELS[severity] : `${count} ${SEVERITY_LABELS[severity]}`}
    </span>
  )
}
