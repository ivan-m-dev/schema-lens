import type { ReactNode } from 'react'
import { classNames } from '../utils/classNames'
import styles from './CodePanel.module.css'

interface CodePanelProps {
  title: string
  hint: string
  className?: string
  children: ReactNode
}

export function CodePanel({ title, hint, className, children }: CodePanelProps) {
  return (
    <section aria-label={title} className={classNames(styles.panel, className)}>
      <div className={styles.header}>
        <h2 className={styles.title}>{title}</h2>
        <span className={styles.hint}>{hint}</span>
      </div>
      <div className={styles.scroll}>
        <div className={styles.rows}>{children}</div>
      </div>
    </section>
  )
}
