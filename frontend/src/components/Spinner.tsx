import styles from './Spinner.module.css'

interface SpinnerProps {
  size?: number
}

/** Decorative: put it next to a text that says what is running. */
export function Spinner({ size = 24 }: SpinnerProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="2.8"
      strokeLinecap="round"
      aria-hidden="true"
      className={styles.spinner}
    >
      <circle cx="12" cy="12" r="10" className={styles.track} />
      <path d="M12 2a10 10 0 0 1 10 10" className={styles.arc} />
    </svg>
  )
}
