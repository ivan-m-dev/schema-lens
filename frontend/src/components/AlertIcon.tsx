import type { ComponentProps } from 'react'

export function AlertIcon(props: ComponentProps<'svg'>) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
      {...props}
    >
      <circle cx="10" cy="10" r="8" />
      <path d="M10 6v5M10 14v.01" />
    </svg>
  )
}
