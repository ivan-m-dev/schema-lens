import styles from './Logo.module.css'

interface LogoProps {
  size?: 'header' | 'large'
}

export function Logo({ size = 'header' }: LogoProps) {
  return (
    <span className={`${styles.logo} ${styles[size]}`}>
      <svg
        width="22"
        height="22"
        viewBox="0 0 22 22"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <circle cx="9.5" cy="9.5" r="7" />
        <path d="M15 15l5 5M6.5 8h6M6.5 11h4" />
      </svg>
      SchemaLens
    </span>
  )
}
