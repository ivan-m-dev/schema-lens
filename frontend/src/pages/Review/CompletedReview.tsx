import { useEffect, useMemo, useState } from 'react'
import { Button } from '../../components/Button'
import { CodePanel } from '../../components/CodePanel'
import { DiffView } from '../../components/DiffView'
import { ErrorBanner } from '../../components/ErrorBanner'
import { FindingCard } from '../../components/FindingCard'
import { FindingGroups } from '../../components/FindingGroups'
import type { Finding, PatchState, Review } from '../../types'
import { classNames } from '../../utils/classNames'
import { type DiffRow, diffLines } from '../../utils/diff'
import { downloadText } from '../../utils/downloadText'
import { ReviewHeader } from './ReviewHeader'
import styles from './ReviewPage.module.css'
import { useFindingSelection } from './useFindingSelection'

const OUTCOMES: Record<Exclude<PatchState, 'pending'>, { label: string; patchTitle: string }> = {
  accepted: { label: 'Accepted', patchTitle: 'Applied patch' },
  rejected: { label: 'Rejected', patchTitle: 'Rejected patch' },
  skipped: { label: 'Skipped', patchTitle: 'Skipped patch' },
}

export function CompletedReview({ review }: { review: Review }) {
  const { columnsRef, selected, toggleFromCard } = useFindingSelection(review.findings)
  const result = review.resultDbml ?? review.originalDbml
  const rows = useMemo(() => diffLines(review.originalDbml, result), [review.originalDbml, result])

  const count = (state: PatchState) =>
    review.findings.filter(({ patch }) => patch?.state === state).length
  const skipped = count('skipped')

  return (
    <>
      <ReviewHeader
        review={review}
        actions={
          <>
            <CopyButton text={result} />
            <Button onClick={() => downloadText('schema.dbml', result)}>Download .dbml</Button>
          </>
        }
      />
      {review.aiStatus === 'failed' && (
        <ErrorBanner>The AI analysis failed, so this review has only rule findings.</ErrorBanner>
      )}
      <div ref={columnsRef} className={styles.columns}>
        <CodePanel
          title="Changes"
          hint={count('accepted') > 0 ? 'Before and after' : 'No changes were applied.'}
          className={styles.code}
        >
          <DiffView
            rows={rows}
            isSelected={(row) => selected !== undefined && isRelated(row, selected)}
          />
        </CodePanel>
        <section aria-label="Findings and decisions" className={styles.findings}>
          <div className={styles.findingsHeader}>
            <h2 className={styles.findingsTitle}>Findings</h2>
            <span className={styles.muted}>
              {`${count('accepted')} accepted, ${count('rejected')} rejected`}
              {skipped > 0 && `, ${skipped} skipped`}
            </span>
          </div>
          <FindingGroups
            findings={review.findings}
            titleTag="h3"
            renderFinding={(finding) => {
              const state = finding.patch?.state
              const outcome = state && state !== 'pending' ? OUTCOMES[state] : undefined
              return (
                <FindingCard
                  key={finding.id}
                  finding={finding}
                  selected={finding === selected}
                  onToggle={() => toggleFromCard(finding.id)}
                  patchTitle={outcome?.patchTitle ?? ''}
                  outcome={
                    <span className={classNames(styles.outcome, outcome && state && styles[state])}>
                      {outcome?.label ?? 'Advice only, no patch'}
                    </span>
                  }
                  note={state === 'skipped' ? `Not applied: ${finding.patch?.skipReason}` : undefined}
                />
              )
            }}
          />
        </section>
      </div>
    </>
  )
}

function isRelated(row: DiffRow, { line, patch }: Finding) {
  return patch?.state === 'accepted'
    ? row.kind !== 'same' && patch.lines.includes(row.origin)
    : row.before === line
}

function CopyButton({ text }: { text: string }) {
  const [label, setLabel] = useState('Copy DBML')

  useEffect(() => {
    if (label === 'Copy DBML') return
    const timer = setTimeout(() => setLabel('Copy DBML'), 2000)
    return () => clearTimeout(timer)
  }, [label])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setLabel('Copied')
    } catch {
      setLabel('Copy failed')
    }
  }

  return (
    <Button variant="secondary" onClick={copy}>
      {label}
    </Button>
  )
}
