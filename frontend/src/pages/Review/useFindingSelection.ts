import { useEffect, useRef, useState } from 'react'
import type { Finding } from '../../types'

interface Selection {
  id?: string
  clicked?: 'card' | 'code'
}

export function useFindingSelection(findings: Finding[]) {
  const [selection, setSelection] = useState<Selection>({ id: findings[0]?.id })
  const columnsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!selection.clicked) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const behavior = reduced ? 'auto' : 'smooth'
    const columns = columnsRef.current

    if (selection.clicked === 'card') {
      const row = columns?.querySelector<HTMLElement>('div[data-selected]')
      const box = row?.offsetParent
      if (row && box) box.scrollTo({ top: row.offsetTop - box.clientHeight / 2, behavior })
    }

    // the cards change their height first, so the final position is known only after that
    let current = true
    const cancel = () => {
      current = false
    }
    window.addEventListener('wheel', cancel, { once: true, passive: true })
    const animations = columns?.getAnimations({ subtree: true }) ?? []
    void Promise.allSettled(animations.map(({ finished }) => finished)).then(() => {
      if (!current) return
      columns
        ?.querySelector('article[data-selected]')
        ?.scrollIntoView({ block: 'nearest', behavior })
    })
    return () => {
      cancel()
      window.removeEventListener('wheel', cancel)
    }
  }, [selection])

  return {
    columnsRef,
    selected: findings.find(({ id }) => id === selection.id),
    toggleFromCard: (id: string) =>
      setSelection((previous) => ({ id: previous.id === id ? undefined : id, clicked: 'card' })),
    selectFromCode: (id: string) => setSelection({ id, clicked: 'code' }),
  }
}
