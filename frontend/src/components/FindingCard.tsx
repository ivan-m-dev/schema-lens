import type { ReactNode } from 'react'
import type { Finding, Patch } from '../types'
import { classNames } from '../utils/classNames'
import styles from './FindingCard.module.css'
import { SeverityBadge } from './SeverityBadge'

const SOURCES = { rule: 'Rule', ai: 'AI' }

interface FindingCardProps {
  finding: Finding
  selected: boolean
  onSelect: () => void
  patchTitle: string
  actions?: ReactNode
  outcome?: ReactNode
  note?: string
}

export function FindingCard({
  finding,
  selected,
  onSelect,
  patchTitle,
  actions,
  outcome,
  note,
}: FindingCardProps) {
  const summary = (
    <span className={styles.summary}>
      <span className={styles.details}>
        <SeverityBadge severity={finding.severity} />
        <span>{SOURCES[finding.source]}</span>
        <span>{finding.category}</span>
        <span>Line {finding.line}</span>
      </span>
      <span className={styles.message}>{finding.message}</span>
    </span>
  )

  return (
    <article
      data-selected={selected || undefined}
      className={classNames(styles.card, selected && styles.selected)}
    >
      {outcome ? (
        <button
          type="button"
          className={classNames(styles.toggle, styles.whole)}
          aria-expanded={selected}
          onClick={onSelect}
        >
          {summary}
          {outcome}
          <ChevronIcon />
        </button>
      ) : (
        <div className={styles.header}>
          <button
            type="button"
            className={styles.toggle}
            aria-expanded={selected}
            onClick={onSelect}
          >
            {summary}
          </button>
          {actions}
        </div>
      )}
      {note && <div className={styles.note}>{note}</div>}
      {selected && (
        <div className={styles.body}>
          <p className={styles.rationale}>{finding.rationale}</p>
          {finding.patch && <PatchPreview title={patchTitle} patch={finding.patch} />}
        </div>
      )}
    </article>
  )
}

function PatchPreview({ title, patch }: { title: string; patch: Patch }) {
  return (
    <div className={styles.patch}>
      <div className={styles.patchHeader}>
        <span className={styles.patchTitle}>{title}</span>
        <span className={styles.patchType}>{patch.type}</span>
      </div>
      <div className={styles.patchLines}>
        {patch.preview.map((line, index) => {
          const added = line.startsWith('+')
          return (
            <div key={index} className={classNames(styles.patchLine, added && styles.added)}>
              <span className={styles.sign}>{added ? '+' : '−'}</span>
              <span>{line.slice(1)}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function ChevronIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={styles.chevron}
    >
      <path d="M4 6l4 4 4-4" />
    </svg>
  )
}
