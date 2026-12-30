import type { ComponentProps } from 'react'
import { Link } from 'react-router'
import { classNames } from '../utils/classNames'
import styles from './Button.module.css'

interface ButtonStyle {
  variant?: 'primary' | 'secondary' | 'danger'
  size?: 'medium' | 'large'
}

function buttonClass({ variant = 'primary', size = 'medium' }: ButtonStyle, extra?: string) {
  return classNames(styles.button, styles[variant], styles[size], extra)
}

type ButtonProps = ButtonStyle & ComponentProps<'button'>

export function Button({ variant, size, className, type = 'button', ...rest }: ButtonProps) {
  return <button type={type} className={buttonClass({ variant, size }, className)} {...rest} />
}

type ButtonLinkProps = ButtonStyle & ComponentProps<typeof Link>

/** A link that looks like a button: use it when the action only opens another page. */
export function ButtonLink({ variant, size, className, ...rest }: ButtonLinkProps) {
  return <Link className={buttonClass({ variant, size }, className)} {...rest} />
}
