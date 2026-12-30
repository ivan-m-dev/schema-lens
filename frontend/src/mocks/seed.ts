import type { AppState } from '../context/appState'
import type { Finding, PatchState, Review, User } from '../types'
import { EXAMPLE_SCHEMA } from '../utils/exampleSchema'
import { applyPatches, exampleFindings, patchId } from './exampleFindings'

// Mock accounts, not real secrets.
export const USERS: (User & { password: string })[] = [
  { id: 'user-1', email: 'demo@example.com', password: 'demo-password' },
  { id: 'user-2', email: 'second@example.com', password: 'demo-password' },
]

const FIXED_SCHEMA = `Enum order_status {
  pending
  paid
  shipped
  cancelled
}

Table users {
  id int [pk]
  email varchar [unique]
  full_name varchar
  created_at timestamp
}

Table orders {
  id int [pk]
  user_id int
  total decimal(12,2)
  status order_status
  created_at timestamp

  indexes {
    user_id
  }
}

Ref: orders.user_id > users.id`

/** A day of December 2026 in local time, so the list looks the same in every time zone. */
const december = (day: number, hours: number, minutes: number) =>
  new Date(2026, 11, day, hours, minutes).toISOString()

function completedExample(): Review {
  const id = 'review-2'
  const states: Record<string, PatchState> = {
    [patchId(id, 'pk')]: 'accepted',
    [patchId(id, 'money')]: 'accepted',
    [patchId(id, 'fk')]: 'accepted',
    [patchId(id, 'email')]: 'accepted',
    [patchId(id, 'enum')]: 'skipped',
    [patchId(id, 'naming')]: 'rejected',
  }
  const findings = exampleFindings(id).map((finding): Finding => {
    if (!finding.patch) return finding
    const state = states[finding.patch.id]
    const skipReason =
      state === 'skipped'
        ? 'the schema did not parse after this patch. The column was left unchanged.'
        : undefined
    return { ...finding, patch: { ...finding.patch, state, skipReason } }
  })
  const accepted = Object.keys(states).filter((patch) => states[patch] === 'accepted')

  return {
    id,
    userId: 'user-1',
    name: 'Online shop',
    originalDbml: EXAMPLE_SCHEMA,
    resultDbml: applyPatches(id, EXAMPLE_SCHEMA, accepted),
    status: 'completed',
    aiStatus: 'ok',
    tableCount: 2,
    createdAt: december(28, 11, 5),
    completedAt: december(28, 11, 12),
    findings,
  }
}

export function createSeed(): AppState {
  return {
    userId: null,
    runs: [],
    drafts: {},
    reviews: [
      {
        id: 'review-1',
        userId: 'user-1',
        name: 'Online shop',
        originalDbml: EXAMPLE_SCHEMA,
        status: 'awaiting_decisions',
        aiStatus: 'ok',
        tableCount: 2,
        createdAt: december(28, 15, 42),
        findings: exampleFindings('review-1'),
      },
      completedExample(),
      {
        id: 'review-3',
        userId: 'user-1',
        name: 'Shop after fixes',
        originalDbml: FIXED_SCHEMA,
        resultDbml: FIXED_SCHEMA,
        status: 'completed',
        aiStatus: 'ok',
        tableCount: 2,
        createdAt: december(27, 18, 20),
        completedAt: december(27, 18, 20),
        findings: [],
      },
      {
        id: 'review-4',
        userId: 'user-1',
        name: 'users, orders',
        originalDbml: EXAMPLE_SCHEMA,
        status: 'awaiting_decisions',
        aiStatus: 'failed',
        tableCount: 2,
        createdAt: december(27, 9, 14),
        findings: exampleFindings('review-4').filter(({ source }) => source === 'rule'),
      },
    ],
  }
}
