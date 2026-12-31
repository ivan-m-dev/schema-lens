import { memo, type PointerEvent, useLayoutEffect, useRef } from 'react'
import { classNames } from '../../utils/classNames'
import styles from './LensBackground.module.css'
import { LENS_COLUMNS } from './lensText'

const GLASS_RADIUS = 85
const LENS_CENTER = 91
const ZOOM = 1.35
const START = { x: 106, y: 273 }

export const LensBackground = memo(function LensBackground() {
  const magnifiedRef = useRef<HTMLDivElement>(null)
  const lensRef = useRef<SVGSVGElement>(null)

  // moves the elements directly: a render on every pointer move would be too slow
  const moveTo = (x: number, y: number) => {
    if (!magnifiedRef.current || !lensRef.current) return
    // the text grows around the point under the center of the lens
    magnifiedRef.current.style.transform = `translate(${x * (1 - ZOOM)}px, ${y * (1 - ZOOM)}px) scale(${ZOOM})`
    magnifiedRef.current.style.clipPath = `circle(${GLASS_RADIUS / ZOOM}px at ${x}px ${y}px)`
    lensRef.current.style.transform = `translate(${x - LENS_CENTER}px, ${y - LENS_CENTER}px)`
  }

  useLayoutEffect(() => moveTo(START.x, START.y), [])

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const { left, top } = event.currentTarget.getBoundingClientRect()
    moveTo(Math.round(event.clientX - left), Math.round(event.clientY - top))
  }

  return (
    <div aria-hidden="true" className={styles.background} onPointerMove={follow}>
      <div className={styles.text}>
        {LENS_COLUMNS.map((lines, index) => (
          <div key={index} className={styles.column}>
            {lines.map(({ keyword, text }) => keyword + text).join('\n')}
          </div>
        ))}
      </div>
      <div ref={magnifiedRef} className={classNames(styles.text, styles.magnified)}>
        {LENS_COLUMNS.map((lines, index) => (
          <div key={index} className={styles.column}>
            {lines.map(({ keyword, text, problem }, line) => (
              <div key={line}>
                {keyword && <span className={styles.keyword}>{keyword}</span>}
                {problem ? <span className={styles.problem}>{text}</span> : text}
              </div>
            ))}
          </div>
        ))}
      </div>
      <svg
        ref={lensRef}
        width="273"
        height="273"
        viewBox="0 0 420 420"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        className={styles.lens}
      >
        <circle cx="140" cy="140" r="132" strokeWidth="10" />
        <path d="M240 240l70 70" strokeWidth="22" />
      </svg>
    </div>
  )
})
