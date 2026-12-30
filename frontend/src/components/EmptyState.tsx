import type { ReactNode } from 'react'
import { classNames } from '../utils/classNames'
import styles from './EmptyState.module.css'

interface EmptyStateProps {
  title: string
  children: ReactNode
  icon?: ReactNode
  action?: ReactNode
  /** The message is the whole page, so its title is the page heading. */
  page?: boolean
}

export function EmptyState({ title, children, icon, action, page = false }: EmptyStateProps) {
  const Heading = page ? 'h1' : 'h2'

  return (
    <div className={classNames(styles.state, page && styles.page)}>
      {icon}
      <Heading className={styles.title}>{title}</Heading>
      <p className={styles.text}>{children}</p>
      {action}
    </div>
  )
}
