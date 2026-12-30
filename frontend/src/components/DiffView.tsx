import { classNames } from '../utils/classNames'
import type { DiffRow } from '../utils/diff'
import { CodeLine } from './CodeLine'
import styles from './DiffView.module.css'

const SIGNS = { same: '', removed: '−', added: '+' }

interface DiffViewProps {
  rows: DiffRow[]
  isSelected: (row: DiffRow) => boolean
}

export function DiffView({ rows, isSelected }: DiffViewProps) {
  return rows.map((row, index) => {
    const selected = isSelected(row)

    return (
      <div
        key={index}
        data-selected={selected || undefined}
        className={classNames(
          styles.row,
          selected && styles.selected,
          row.kind !== 'same' && styles[row.kind],
        )}
      >
        <span className={styles.number}>{row.before}</span>
        <span className={styles.number}>{row.after}</span>
        <span className={styles.sign}>{SIGNS[row.kind]}</span>
        <span className={styles.text}>
          <CodeLine text={row.text} />
        </span>
      </div>
    )
  })
}
