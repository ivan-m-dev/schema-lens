import type { Finding, Patch } from '../types'

/** Replaces `remove` lines at line `at` of the original text (from 1) with `insert`. */
export interface LineEdit {
  at: number
  remove: 0 | 1
  insert: string[]
}

type FindingTemplate = Omit<Finding, 'id' | 'patch'> & {
  key: string
  patch?: Pick<Patch, 'type' | 'preview'> & { edits: LineEdit[] }
}

const TEMPLATES: FindingTemplate[] = [
  {
    key: 'pk',
    source: 'rule',
    ruleId: 'LINT-1',
    category: 'keys',
    severity: 'high',
    location: 'orders',
    line: 8,
    message: 'orders has no primary key',
    rationale:
      'Without a primary key, rows in orders cannot be identified reliably and duplicates are not prevented. The table already has an id column that can serve as the key.',
    patch: {
      type: 'add_constraint',
      preview: ['-  id int', '+  id int [pk]'],
      edits: [{ at: 9, remove: 1, insert: ['  id int [pk]'] }],
    },
  },
  {
    key: 'money',
    source: 'rule',
    ruleId: 'LINT-5',
    category: 'types',
    severity: 'high',
    location: 'orders.total',
    line: 11,
    message: 'orders.total stores money as float',
    rationale:
      'Float is a binary approximation, so sums and comparisons of amounts can be off by a cent. A decimal type stores the exact value.',
    patch: {
      type: 'change_type',
      preview: ['-  total float', '+  total decimal(12,2)'],
      edits: [{ at: 11, remove: 1, insert: ['  total decimal(12,2)'] }],
    },
  },
  {
    key: 'fk',
    source: 'rule',
    ruleId: 'LINT-2',
    category: 'indexes',
    severity: 'medium',
    location: 'orders.user_id',
    line: 17,
    message: 'Foreign key orders.user_id has no index',
    rationale:
      'PostgreSQL does not index foreign keys automatically. Finding the orders of a user, or deleting a user, has to scan the whole table.',
    patch: {
      type: 'add_index',
      preview: ['+  indexes {', '+    user_id', '+  }'],
      edits: [{ at: 15, remove: 0, insert: ['', '  indexes {', '    user_id', '  }'] }],
    },
  },
  {
    key: 'email',
    source: 'ai',
    category: 'constraints',
    severity: 'medium',
    location: 'users.email',
    line: 3,
    message: 'users.email should be unique',
    rationale:
      'Email usually identifies an account. Without a unique constraint, two users can be saved with the same address.',
    patch: {
      type: 'add_constraint',
      preview: ['-  email varchar', '+  email varchar [unique]'],
      edits: [{ at: 3, remove: 1, insert: ['  email varchar [unique]'] }],
    },
  },
  {
    key: 'enum',
    source: 'ai',
    category: 'types',
    severity: 'low',
    location: 'orders.status',
    line: 12,
    message: 'orders.status is an enum candidate',
    rationale:
      'An order status normally has a small fixed set of values. An enum documents them and rejects typos. Check that the proposed values match your process.',
    patch: {
      type: 'add_enum',
      preview: [
        '+Enum order_status {',
        '+  pending',
        '+  paid',
        '+  shipped',
        '+  cancelled',
        '+}',
        '-  status varchar',
        '+  status order_status',
      ],
      edits: [
        {
          at: 1,
          remove: 0,
          insert: ['Enum order_status {', '  pending', '  paid', '  shipped', '  cancelled', '}', ''],
        },
        { at: 12, remove: 1, insert: ['  status order_status'] },
      ],
    },
  },
  {
    key: 'naming',
    source: 'rule',
    ruleId: 'LINT-4',
    category: 'naming',
    severity: 'low',
    location: 'users.fullName',
    line: 4,
    message: 'users.fullName breaks the snake_case style',
    rationale:
      'Most names in this schema use snake_case. One style avoids quoted identifiers and mistakes in queries.',
    patch: {
      type: 'rename',
      preview: ['-  fullName varchar', '+  full_name varchar'],
      edits: [{ at: 4, remove: 1, insert: ['  full_name varchar'] }],
    },
  },
  {
    key: 'address',
    source: 'ai',
    category: 'normalization',
    severity: 'low',
    location: 'orders.shipping_address',
    line: 13,
    message: 'orders.shipping_address may belong to a separate table',
    rationale:
      'If customers reuse addresses, the same text is repeated in many orders. Consider an addresses table. Keep the column if you need the address exactly as it was when the order was placed.',
  },
]

const findingId = (reviewId: string, key: string) => `${reviewId}:${key}`

export const patchId = (reviewId: string, key: string) => `${findingId(reviewId, key)}:patch`

export function exampleFindings(reviewId: string): Finding[] {
  return TEMPLATES.map(({ key, patch, ...finding }) => ({
    ...finding,
    id: findingId(reviewId, key),
    patch: patch && {
      id: patchId(reviewId, key),
      type: patch.type,
      preview: patch.preview,
      lines: patch.edits.map(({ at }) => at),
      state: 'pending',
    },
  }))
}

export function applyPatches(reviewId: string, dbml: string, patchIds: string[]) {
  const edits = TEMPLATES.filter(({ key }) => patchIds.includes(patchId(reviewId, key)))
    .flatMap(({ patch }) => patch?.edits ?? [])
    // from the bottom up, so the line numbers above stay right
    .sort((a, b) => b.at - a.at)

  const lines = dbml.split('\n')
  for (const { at, remove, insert } of edits) {
    lines.splice(at - 1, remove, ...insert)
  }
  return lines.join('\n')
}
