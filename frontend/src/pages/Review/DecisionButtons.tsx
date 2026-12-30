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
        {rejectText}
      </button>
      <button
        type="button"
        className={classNames(styles.button, styles.accept, primary && !decision && styles.primary)}
        aria-pressed={accepted}
        aria-label={`${acceptText}: ${subject}`}
        onClick={() => onDecide('accepted')}
      >
        {acceptText}
      </button>
    </div>
  )
}
