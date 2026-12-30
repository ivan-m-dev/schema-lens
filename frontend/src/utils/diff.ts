export interface DiffRow {
  kind: 'same' | 'removed' | 'added'
  text: string
  before?: number
  after?: number
  /** For an added row: the line that it replaces or stands before. */
  origin: number
}

export function diffLines(before: string, after: string): DiffRow[] {
  const a = before.split('\n')
  const b = after.split('\n')
  const rows: DiffRow[] = []
  let x = 0
  let y = 0

  for (const [nextX, nextY] of [...commonLines(a, b), [a.length, b.length]]) {
    const firstRemoved = x
    const removedCount = nextX - x
    for (; x < nextX; x++) {
      rows.push({ kind: 'removed', text: a[x], before: x + 1, origin: x + 1 })
    }
    for (let i = 0; y < nextY; y++, i++) {
      const origin = (i < removedCount ? firstRemoved + i : nextX) + 1
      rows.push({ kind: 'added', text: b[y], after: y + 1, origin })
    }
    if (x < a.length && y < b.length) {
      rows.push({ kind: 'same', text: a[x], before: x + 1, after: y + 1, origin: x + 1 })
      x++
      y++
    }
  }
  return rows
}

/** Pairs of indexes of the lines that both texts keep (Myers' algorithm). */
function commonLines(a: string[], b: string[]): [number, number][] {
  const reached = new Map([[1, 0]])
  const history: Map<number, number>[] = []

  search: for (let edits = 0; ; edits++) {
    history.push(new Map(reached))
    for (let k = -edits; k <= edits; k += 2) {
      let x = startOf(reached, k, edits)
      while (x < a.length && x - k < b.length && a[x] === b[x - k]) x++
      reached.set(k, x)
      if (x >= a.length && x - k >= b.length) break search
    }
  }

  const pairs: [number, number][] = []
  let x = a.length
  let k = a.length - b.length
  for (let edits = history.length - 1; edits >= 0; edits--) {
    const start = startOf(history[edits], k, edits)
    while (x > start) {
      x--
      pairs.push([x, x - k])
    }
    const down = goesDown(history[edits], k, edits)
    x = down ? start : start - 1
    k = down ? k + 1 : k - 1
  }
  return pairs.reverse()
}

function goesDown(reached: Map<number, number>, k: number, edits: number) {
  return k === -edits || (k !== edits && reached.get(k - 1)! < reached.get(k + 1)!)
}

function startOf(reached: Map<number, number>, k: number, edits: number) {
  return goesDown(reached, k, edits) ? reached.get(k + 1)! : reached.get(k - 1)! + 1
}
