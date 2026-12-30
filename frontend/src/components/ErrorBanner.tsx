import type { ReactNode } from 'react'
import { classNames } from '../utils/classNames'
import styles from './ErrorBanner.module.css'

interface ErrorBannerProps {
  /** Without a title the banner is compact: one line of text, no icon. */
  title?: string
  children: ReactNode
  action?: ReactNode
  /** Lets a field point to the message with aria-describedby. */
  id?: string
}

export function ErrorBanner({ title, children, action, id }: ErrorBannerProps) {
  return (
    <div role="alert" id={id} className={classNames(styles.banner, !title && styles.compact)}>
      {title && (
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          aria-hidden="true"
          className={styles.icon}
        >
          <circle cx="10" cy="10" r="8" />
          <path d="M10 6v5M10 14v.01" />
        </svg>
      )}
      <div className={styles.body}>
        {title && <div className={styles.title}>{title}</div>}
        <div>{children}</div>
      </div>
      {action}
    </div>
  )
}
