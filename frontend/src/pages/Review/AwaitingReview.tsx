import { useState } from 'react'
import { Button } from '../../components/Button'
import { CodePanel } from '../../components/CodePanel'
import { ConfirmModal } from '../../components/ConfirmModal'
import { ErrorBanner } from '../../components/ErrorBanner'
import { FindingCard } from '../../components/FindingCard'
import { FindingGroups } from '../../components/FindingGroups'
import { SchemaLines } from '../../components/SchemaLines'
import { Spinner } from '../../components/Spinner'
import { useApp } from '../../context/useApp'
import type { Decisions, Review } from '../../types'
import { ApiError } from '../../utils/apiError'
import { describeError } from '../../utils/describeError'
import { formatCount } from '../../utils/format'
import { DecisionButtons } from './DecisionButtons'
import { ReviewHeader } from './ReviewHeader'
import styles from './ReviewPage.module.css'
import { useFindingSelection } from './useFindingSelection'

export function AwaitingReview({ review }: { review: Review }) {
  const { drafts, saveDraft, applyDecisions } = useApp()
  const { columnsRef, selected, toggleFromCard, selectFromCode } = useFindingSelection(
    review.findings,
  )
  const [confirming, setConfirming] = useState(false)

  const decisions = drafts[review.id] ?? {}
  const patchIds = review.findings.flatMap(({ patch }) => (patch ? [patch.id] : []))
  const accepted = patchIds.filter((id) => decisions[id] === 'accepted').length
  const rejected = patchIds.filter((id) => decisions[id] === 'rejected').length
  const undecided = patchIds.length - accepted - rejected
  const applyLabel =
    accepted > 0 ? `Apply ${formatCount(accepted, 'patch', 'patches')}` : 'Finish without patches'

  const decide = (patchId: string, decision: Decisions[string]) => {
    const { [patchId]: previous, ...others } = decisions
    saveDraft(review.id, previous === decision ? others : { ...others, [patchId]: decision })
  }

  const decideAll = (decision: Decisions[string]) =>
    saveDraft(review.id, Object.fromEntries(patchIds.map((id) => [id, decision])))

  const apply = () => {
    setConfirming(false)
    void applyDecisions(review.id, decisions)
  }

  return (
    <>
      <ReviewHeader
        review={review}
        summary={
          `${accepted} accepted, ${rejected} rejected, ${undecided} undecided.` +
          (undecided > 0 ? ' Undecided patches count as rejected.' : '')
        }
        actions={
          <>
            {patchIds.length > 0 && (
              <>
                <Button variant="secondary" onClick={() => decideAll('rejected')}>
                  Reject all
                </Button>
                <Button variant="secondary" onClick={() => decideAll('accepted')}>
                  Accept all
                </Button>
              </>
            )}
            <Button
              variant={accepted > 0 ? 'primary' : 'secondary'}
              className={styles.finish}
              onClick={() => setConfirming(true)}
            >
              {applyLabel}
            </Button>
          </>
        }
      />
      {review.aiStatus === 'failed' && <AiFailedBanner review={review} />}
      <div ref={columnsRef} className={styles.columns}>
        <CodePanel title="Submitted DBML" hint="Read-only" className={styles.code}>
          <SchemaLines
            dbml={review.originalDbml}
            findings={review.findings}
            selected={selected}
            onSelect={selectFromCode}
          />
        </CodePanel>
        <section aria-label="Findings" className={styles.findings}>
          <FindingGroups
            findings={review.findings}
            renderFinding={(finding) => {
              const { id, patch, message } = finding
              const isSelected = finding === selected
              return (
                <FindingCard
                  key={id}
                  finding={finding}
                  selected={isSelected}
                  onToggle={() => toggleFromCard(id)}
                  patchTitle="Patch preview"
                  actions={
                    patch ? (
                      <DecisionButtons
                        subject={message}
                        decision={decisions[patch.id]}
                        onDecide={(decision) => decide(patch.id, decision)}
                        primary={isSelected}
                      />
                    ) : (
                      <span className={styles.muted}>Advice only, no patch</span>
                    )
                  }
                />
              )
            }}
          />
        </section>
      </div>
      <ConfirmModal
        open={confirming}
        title={`${applyLabel}?`}
        confirmLabel={applyLabel}
        onConfirm={apply}
        onClose={() => setConfirming(false)}
      >
        <dl className={styles.counts}>
          <div>
            <dt>Accepted</dt>
            <dd>{accepted}</dd>
          </div>
          <div>
            <dt>Rejected</dt>
            <dd>{rejected}</dd>
          </div>
          <div>
            <dt>Undecided, will be rejected</dt>
            <dd>{undecided}</dd>
          </div>
        </dl>
        <p className={styles.warning}>
          Decisions can be applied only once. After that the review is read-only.
        </p>
      </ConfirmModal>
    </>
  )
}

function AiFailedBanner({ review }: { review: Review }) {
  const { retryAnalysis } = useApp()
  const [running, setRunning] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)

  const retry = async () => {
    if (running) return
    setError(null)
    setRunning(true)
    try {
      await retryAnalysis(review.id)
    } catch (reason) {
      if (!(reason instanceof ApiError)) throw reason
      setError(reason)
    } finally {
      setRunning(false)
    }
  }

  const { title, text } = error
    ? describeError(error)
    : {
        title: 'AI analysis failed',
        text:
          review.findings.length > 0
            ? 'The LLM provider did not respond in time. The rule findings below are complete and you can still decide on them.'
            : 'The LLM provider did not respond in time. The rules found no problems in this schema.',
      }

  return (
    <ErrorBanner
      title={title}
      action={
        <Button variant="secondary" aria-disabled={running} onClick={retry}>
          {running && <Spinner size={16} />}
          {running ? 'Analyzing' : 'Retry AI analysis'}
        </Button>
      }
    >
      {text}
    </ErrorBanner>
  )
}
