import { type ReactNode, useEffect } from 'react'
import { classNames } from '../utils/classNames'
import styles from './Page.module.css'

interface PageProps {
  /** Name of the browser tab. */
  title: string
  children: ReactNode
  /** Wide pages use the full 1440 px, the others 1024 px. */
  wide?: boolean
  /** Puts the content in the middle of the window. */
  centered?: boolean
}

export function Page({ title, children, wide, centered }: PageProps) {
  useEffect(() => {
    document.title = `${title} | SchemaLens`
  }, [title])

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

/** Page title on the left, actions on the right. */
export function PageHeading({ title, children }: PageHeadingProps) {
  return (
    <div className={styles.heading}>
      <h1 className={styles.title}>{title}</h1>
      {children && <div className={styles.actions}>{children}</div>}
    </div>
  )
}
