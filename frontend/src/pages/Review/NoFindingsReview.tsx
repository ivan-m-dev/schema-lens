import { ButtonLink } from '../../components/Button'
import { CodePanel } from '../../components/CodePanel'
import { EmptyState } from '../../components/EmptyState'
import { SchemaLines } from '../../components/SchemaLines'
import type { Review } from '../../types'
import { ReviewHeader } from './ReviewHeader'
import styles from './ReviewPage.module.css'

export function NoFindingsReview({ review }: { review: Review }) {
  return (
    <>
      <ReviewHeader review={review} />
      <div className={styles.columns}>
        <CodePanel title="Submitted DBML" hint="Read-only">
          <SchemaLines dbml={review.originalDbml} />
        </CodePanel>
        <section aria-label="Findings" className={styles.noFindings}>
          <EmptyState
            title="No findings"
            icon={<CheckIcon />}
            action={<ButtonLink to="/reviews/new">New review</ButtonLink>}
          >
            {review.aiStatus === 'ok'
              ? 'The rules and the AI analysis found no problems in this schema.'
              : 'The rules found no problems in this schema. The AI analysis failed.'}
          </EmptyState>
        </section>
      </div>
    </>
  )
}

function CheckIcon() {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 40 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={styles.checkIcon}
    >
      <circle cx="20" cy="20" r="17" />
      <path d="M12.5 20.5l5 5 10-11" />
    </svg>
  )
}
