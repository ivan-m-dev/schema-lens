import type { Decisions } from '../../types'
import { classNames } from '../../utils/classNames'
import styles from './DecisionButtons.module.css'

type Decision = Decisions[string]

interface DecisionButtonsProps {
  subject: string
  decision?: Decision
  onDecide: (decision: Decision) => void
  primary: boolean
}

export function DecisionButtons({ subject, decision, onDecide, primary }: DecisionButtonsProps) {
  const rejected = decision === 'rejected'
  const accepted = decision === 'accepted'
  const rejectText = rejected ? 'Rejected' : 'Reject'
  const acceptText = accepted ? 'Accepted' : 'Accept'

  return (
    <div className={styles.group}>
      <button
        type="button"
        className={classNames(styles.button, styles.reject)}
        aria-pressed={rejected}
        aria-label={`${rejectText}: ${subject}`}
        onClick={() => onDecide('rejected')}
      >
        {rejected && <DecisionIcon path="M3 3l7 7M10 3l-7 7" />}
        {rejectText}
      </button>
      <button
        type="button"
        className={classNames(styles.button, styles.accept, primary && !decision && styles.primary)}
        aria-pressed={accepted}
        aria-label={`${acceptText}: ${subject}`}
        onClick={() => onDecide('accepted')}
      >
        {accepted && <DecisionIcon path="M2.5 7l3 3 5.5-7" />}
        {acceptText}
      </button>
    </div>
  )
}

function DecisionIcon({ path }: { path: string }) {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 13 13"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  )
}
