import type { ReactNode } from 'react'
import type { Finding, Severity } from '../types'
import { classNames } from '../utils/classNames'
import { SEVERITY_LABELS } from '../utils/severity'
import styles from './FindingGroups.module.css'

const SEVERITIES: Severity[] = ['high', 'medium', 'low']

interface FindingGroupsProps {
  findings: Finding[]
  titleTag?: 'h2' | 'h3'
  renderFinding: (finding: Finding) => ReactNode
}

export function FindingGroups({
  findings,
  titleTag: Title = 'h2',
  renderFinding,
}: FindingGroupsProps) {
  return SEVERITIES.map((severity) => {
    const group = findings.filter((finding) => finding.severity === severity)
    if (group.length === 0) return null

    return (
      <div key={severity} className={styles.group}>
        <Title className={styles.title}>
          <span className={classNames(styles.dot, styles[severity])} />
          {SEVERITY_LABELS[severity]} <span className={styles.count}>{group.length}</span>
        </Title>
        {group.map(renderFinding)}
      </div>
    )
  })
}
