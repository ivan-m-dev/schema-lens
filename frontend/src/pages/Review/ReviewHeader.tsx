import { type ReactNode, useEffect, useRef, useState } from 'react'
import { BinIcon } from '../../components/BinIcon'
import { Button } from '../../components/Button'
import { DeleteReviewModal } from '../../components/DeleteReviewModal'
import { SeverityBadge } from '../../components/SeverityBadge'
import { StatusBadge } from '../../components/StatusBadge'
import type { Review, Severity } from '../../types'
import { classNames } from '../../utils/classNames'
import { formatCount, formatDate } from '../../utils/format'
import styles from './ReviewHeader.module.css'

const SEVERITIES: Severity[] = ['high', 'medium', 'low']

interface ReviewHeaderProps {
  review: Review
  /** Buttons. With them the header stays on the screen while the page scrolls. */
  actions?: ReactNode
  summary?: string
}

export function ReviewHeader({ review, actions, summary }: ReviewHeaderProps) {
  const headerRef = useRef<HTMLDivElement>(null)
  const [deleting, setDeleting] = useState(false)

  // a long name makes the header higher, and what sticks below it has to move down
  useEffect(() => {
    const header = headerRef.current
    if (!header) return
    const observer = new ResizeObserver(() => {
      const top = Math.max(108, header.offsetHeight + 12)
      header.parentElement?.style.setProperty('--sticky-top', `${top}px`)
    })
    observer.observe(header)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={headerRef}
      className={classNames(styles.header, actions !== undefined && styles.sticky)}
    >
      <div className={styles.about}>
        <div className={styles.nameRow}>
          <h1 tabIndex={-1} className={styles.name}>{review.name}</h1>
          <StatusBadge status={review.status} />
        </div>
        <div className={styles.details}>
          <span>{formatDate(review.createdAt)}</span>
          <span>{formatCount(review.tableCount, 'table')}</span>
          <span>{formatCount(review.findings.length, 'finding')}</span>
          {review.findings.length > 0 && (
            <span className={styles.severities}>
              {SEVERITIES.map((severity) => {
                const { length } = review.findings.filter((item) => item.severity === severity)
                return length > 0 && <SeverityBadge key={severity} severity={severity} count={length} />
              })}
            </span>
          )}
        </div>
      </div>
      <div className={styles.controls}>
        <div className={styles.actions}>
          <Button
            variant="secondary"
            className={styles.delete}
            aria-label="Delete review"
            title="Delete review"
            onClick={() => setDeleting(true)}
          >
            <BinIcon />
          </Button>
          {actions}
        </div>
        {summary && (
          <div aria-live="polite" className={styles.summary}>
            {summary}
          </div>
        )}
      </div>
      <DeleteReviewModal review={deleting ? review : null} onClose={() => setDeleting(false)} />
    </div>
  )
}
