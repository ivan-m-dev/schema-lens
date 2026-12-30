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

    // also after a click on the card itself: it moves when the open card above it closes
    columns
      ?.querySelector('article[data-selected]')
      ?.scrollIntoView({ block: 'nearest', behavior })

    if (selection.clicked === 'card') {
      const row = columns?.querySelector<HTMLElement>('div[data-selected]')
      const box = row?.offsetParent
      if (row && box) box.scrollTo({ top: row.offsetTop - box.clientHeight / 2, behavior })
    }
  }, [selection])

  return {
    columnsRef,
    selected: findings.find(({ id }) => id === selection.id),
    selectFromCard: (id: string) => setSelection({ id, clicked: 'card' }),
    selectFromCode: (id: string) => setSelection({ id, clicked: 'code' }),
  }
}
