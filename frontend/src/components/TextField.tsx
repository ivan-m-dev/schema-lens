import { type ComponentProps, useId } from 'react'
import { classNames } from '../utils/classNames'
import styles from './TextField.module.css'

interface TextFieldProps extends ComponentProps<'input'> {
  label: string
  /** Marks the field as wrong. The message itself is shown by the form. */
  invalid?: boolean
  /** Bolder label for a field that stands alone on a page. */
  prominent?: boolean
}

export function TextField({ label, invalid, prominent, id, className, ...rest }: TextFieldProps) {
  const ownId = useId()
  const fieldId = id ?? ownId

  return (
    <div className={classNames(styles.field, prominent && styles.prominent, className)}>
      <label htmlFor={fieldId} className={styles.label}>
        {label}
      </label>
      <input id={fieldId} className={styles.input} aria-invalid={invalid || undefined} {...rest} />
    </div>
  )
}
