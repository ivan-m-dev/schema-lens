import type { ReactNode } from 'react'
import { classNames } from '../utils/classNames'
import { AlertIcon } from './AlertIcon'
import styles from './ErrorBanner.module.css'

interface ErrorBannerProps {
  title?: string
  children: ReactNode
  action?: ReactNode
  id?: string
}

export function ErrorBanner({ title, children, action, id }: ErrorBannerProps) {
  return (
    <div role="alert" id={id} className={classNames(styles.banner, !title && styles.compact)}>
      {title && <AlertIcon className={styles.icon} />}
      <div className={styles.body}>
        {title && <div className={styles.title}>{title}</div>}
        <div>{children}</div>
      </div>
      {action}
    </div>
  )
}
