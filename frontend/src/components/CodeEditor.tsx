import { type CSSProperties, type Ref, useId, useLayoutEffect, useMemo, useRef } from 'react'
import { classNames } from '../utils/classNames'
import styles from './CodeEditor.module.css'
import { CodeLine } from './CodeLine'
import { Spinner } from './Spinner'

const MIN_LINES = 17

interface CodeEditorProps {
  label: string
  hint: string
  placeholder: string
  value: string
  onChange: (value: string) => void
  invalid?: boolean
  errorLine?: number
  status?: string
  ref?: Ref<HTMLTextAreaElement>
}

export function CodeEditor({
  label,
  hint,
  placeholder,
  value,
  onChange,
  invalid,
  errorLine,
  status,
  ref,
}: CodeEditorProps) {
  const id = useId()
  const colorsRef = useRef<HTMLDivElement>(null)
  const lines = useMemo(() => value.split('\n'), [value])
  const running = status !== undefined

  // without this room a visible scrollbar makes the text scroll away from its colored copy
  useLayoutEffect(() => {
    const input = colorsRef.current?.nextElementSibling as HTMLElement
    input.style.setProperty('--scrollbar', `${input.offsetHeight - input.clientHeight}px`)
  }, [value])

  return (
    <section
      className={classNames(styles.panel, invalid && styles.invalid, running && styles.running)}
    >
      {/* always on the page: screen readers announce only changes inside it */}
      <div role="status">
        {running && (
          <div className={styles.status}>
            <Spinner />
            {status}
          </div>
        )}
      </div>
      {!running && (
        <div className={styles.header}>
          <label htmlFor={id} className={styles.label}>
            {label}
          </label>
          <span id={`${id}-hint`} className={styles.hint}>
            {hint}
          </span>
        </div>
      )}
      <div className={styles.code}>
        {errorLine !== undefined && errorLine <= lines.length && (
          <div
            className={styles.errorLine}
            style={{ top: `calc(var(--inset) + ${errorLine - 1} * var(--line))` }}
          />
        )}
        {running && <div className={styles.scanLine} />}
        <div aria-hidden="true" className={styles.numbers}>
          {lines.map((_, index) => index + 1).join('\n')}
        </div>
        <div className={styles.text}>
          <div ref={colorsRef} aria-hidden="true" className={styles.colors}>
            {lines.map((line, index) => (
              <div key={index} className={styles.colorsLine}>
                <CodeLine text={line} />
              </div>
            ))}
          </div>
          <textarea
            ref={ref}
            id={id}
            className={styles.input}
            style={{ '--lines': Math.max(MIN_LINES, lines.length) } as CSSProperties}
            wrap="off"
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            data-gramm="false"
            placeholder={placeholder}
            disabled={running}
            aria-label={running ? label : undefined}
            aria-describedby={running ? undefined : `${id}-hint`}
            aria-invalid={invalid || undefined}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onScroll={(event) => {
              const left = event.currentTarget.scrollLeft
              if (colorsRef.current) colorsRef.current.style.transform = `translateX(${-left}px)`
            }}
          />
        </div>
      </div>
    </section>
  )
}
