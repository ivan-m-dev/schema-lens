import { useMemo } from 'react'
import type { Finding } from '../types'
import { classNames } from '../utils/classNames'
import { SEVERITY_LABELS } from '../utils/severity'
import { CodeLine } from './CodeLine'
import styles from './SchemaLines.module.css'
import { SeverityBadge } from './SeverityBadge'

interface SchemaLinesProps {
  dbml: string
  findings?: Finding[]
  selected?: Finding
  onSelect?: (id: string) => void
}

export function SchemaLines({ dbml, findings = [], selected, onSelect }: SchemaLinesProps) {
  const lines = useMemo(() => dbml.split('\n'), [dbml])

  return (
    <div className={findings.length > 0 ? styles.withMarks : undefined}>
      {lines.map((text, index) => {
        const number = index + 1
        const marks = findings.filter(({ line }) => line === number)
        const isSelected = selected?.line === number

        return (
          <div
            key={index}
            data-selected={isSelected || undefined}
            className={classNames(styles.line, isSelected && styles.selected)}
          >
            <span className={styles.number}>{number}</span>
            <span className={styles.text}>
              <CodeLine text={text} />
            </span>
            {marks.length > 0 && (
              <span className={styles.marks}>
                {marks.map(({ id, severity, message }) => (
                  <button
                    key={id}
                    type="button"
                    className={styles.mark}
                    aria-label={`${SEVERITY_LABELS[severity]}: ${message}`}
                    onClick={() => onSelect?.(id)}
                  >
                    <SeverityBadge severity={severity} />
                  </button>
                ))}
              </span>
            )}
          </div>
        )
      })}
    </div>
  )
}
