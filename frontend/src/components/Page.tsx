import type { ReactNode } from 'react'
import { classNames } from '../utils/classNames'
import { useDocumentTitle } from '../utils/useDocumentTitle'
import styles from './Page.module.css'

interface PageProps {
  title: string
  children: ReactNode
  /** Wide pages use the full 1440 px, the others 1024 px. */
  wide?: boolean
  centered?: boolean
}

export function Page({ title, children, wide, centered }: PageProps) {
  useDocumentTitle(title)

  return (
    <main className={classNames(styles.page, wide && styles.wide, centered && styles.centered)}>
      {children}
    </main>
  )
}

interface PageHeadingProps {
  title: string
  children?: ReactNode
}

export function PageHeading({ title, children }: PageHeadingProps) {
  return (
    <div className={styles.heading}>
      <h1 tabIndex={-1} className={styles.title}>{title}</h1>
      {children && <div className={styles.actions}>{children}</div>}
    </div>
  )
}
