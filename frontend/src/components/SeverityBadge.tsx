import type { Severity } from '../types'
import { SEVERITY_LABELS } from '../utils/severity'
import styles from './SeverityBadge.module.css'

interface SeverityBadgeProps {
  severity: Severity
}

export function SeverityBadge({ severity }: SeverityBadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[severity]}`}>
      {SEVERITY_LABELS[severity]}
    </span>
  )
}
