# SchemaLens: frontend tasks

Task file for the coding agent. Read sections 1 to 5 before any task, then do **one task at a time**.

## 1. Goal

I have a Claude Design handoff bundle for SchemaLens in `design/`. Convert it into a working Vite + React + TypeScript app in `frontend/` with React Router and `sessionStorage` as the data layer. There is no backend yet: data and review results are mocked, but every interaction works.

Context: `docs/01-project-overview.md` (scope), `docs/02-srs.md` (requirements; IDs such as REV-3 below refer to it). If this file and the SRS disagree, stop and ask.

## 2. Design bundle

`design/*.dc.html` are Claude Design source files, not ordinary web pages. Read every file fully before writing code.

| File | Screen |
| --- | --- |
| `SignIn`, `SignInError` | Sign in; wrong credentials |
| `NewReview`, `NewReviewFilled` | Empty editor; editor with text |
| `NewReviewLoading` | Review is running |
| `NewReviewError` | Error on submit; texts of all error types are in its script |
| `Main` | Review, awaiting decisions |
| `ReviewConfirm` | Apply confirmation (same as `Main` with the dialog open) |
| `ReviewCompleted` | Review, completed: diff and decisions |
| `ReviewAiFailed` | Review with failed AI analysis |
| `ReviewNoFindings` | Completed review without findings |
| `MyReviews`, `MyReviewsEmpty` | List of reviews; empty list |
| `MyReviewsDelete` | Confirmation before a review is deleted |
| `NotFound` | Unknown page or review |
| `canvas.json` | Screen positions on the canvas; not needed in the app |

How to read them:
- Markup is inside `<x-dc>`, page styles in `<helmet>`, logic in `<script type="text/x-dc">`.
- `{{ name }}` is a value from `renderVals()`; `<sc-for>` is a loop; `<sc-if>` is a condition.
- `href="Main.dc.html"` shows where a control leads, not a real URL.
- Do not copy `support.js`, `x-dc` tags or the `DCLogic` class into the app.

These parts of the prototype are fake and must become real:
- `ReviewCompleted` always shows the same decisions. The app shows the user's own.
- "Review" goes straight to the result. In the app the loading state comes first.
- Sign in and form checks do nothing.

## 3. Technical rules

- Stack: React, TypeScript (strict), Vite, `react-router`. Ask before adding any other dependency. No UI kit, no Tailwind, no state library.
- **Keep the visual design exactly:** same layout, spacing, colors, sizes and texts.
- Colors, fonts and radii are CSS variables in `src/styles/theme.css`. Component styles are CSS Modules next to the component. Inline styles only for values computed at run time.
- Fonts Inter (400, 500, 600) and JetBrains Mono (400, 500) are stored as `woff2` in `src/fonts/`; no requests to Google Fonts.
- Shared components are generic and never duplicated per page.
- Accessibility: real buttons, links and labels; visible focus; `prefers-reduced-motion` respected.
- Comments only where the code does not show the reason: a workaround, a browser quirk, a rule from the SRS. No comments that repeat a name.
- UI text is in English. Desktop only, but nothing breaks between 1100 and 2560 px.

```text
frontend/src/
  components/   shared components
  pages/        one folder per route
  context/      AppContext.tsx, useSessionStorage.ts
  mocks/        seed.ts, review logic that the backend will replace
  utils/        dbml.ts (tokens), diff.ts, format.ts
  styles/       theme.css
  fonts/
  types.ts
```

### Main tokens

| Use | Value |
| --- | --- |
| Accent; text on tint | `#1D4F91`; `#173F75` |
| Selected; hover; tinted border | `#E3ECF7`; `#EDF3FA`; `#C3D5EC` |
| Page; surface; border | `#F8FAFC`; `#FFFFFF`; `#E2E8F0` |
| Text; secondary text | `#0F172A`; `#64748B` |
| High; Medium; Low (text on background) | `#991B1B` on `#FEE2E2`; `#92400E` on `#FEF3C7`; `#334155` on `#E2E8F0` |

Take the remaining values from the design files.

### Shared components

`AppHeader`, `Button`, `TextField`, `CodePanel`, `CodeEditor`, `DiffView`, `FindingCard`, `SeverityBadge`, `StatusBadge`, `ConfirmModal`, `DataTable`, `ErrorBanner`, `EmptyState`, `Spinner`.

## 4. Routes

| Route | Page | Access |
| --- | --- | --- |
| `/login` | Sign in | Public; a signed-in user goes to `/reviews/new` |
| `/` | Redirect to `/reviews/new` | Signed in |
| `/reviews/new` | New review | Signed in |
| `/reviews` | My reviews | Signed in |
| `/reviews/:id` | Review | Signed in, owner only; otherwise Not found |
| any other | Not found | Signed in |

There is one role, User. Without a session every route leads to `/login`.

## 5. Data layer

### Types

Field names follow section 6 of the SRS in camelCase.

```ts
type Severity = 'high' | 'medium' | 'low'
type Category = 'keys' | 'indexes' | 'naming' | 'types' | 'normalization' | 'constraints'
type PatchState = 'pending' | 'accepted' | 'rejected' | 'skipped'

interface Patch {
  id: string
  type: string            // PAT-1
  preview: string[]       // lines starting with '+' or '-'
  lines: number[]         // lines of originalDbml that the patch replaces or adds text before
  state: PatchState
  skipReason?: string     // shown after 'Not applied: '
}

interface Finding {
  id: string
  source: 'rule' | 'ai'
  ruleId?: string
  category: Category
  severity: Severity
  location: string        // 'orders.total'
  line: number            // line in originalDbml
  message: string
  rationale: string
  patch?: Patch
}

interface Review {
  id: string
  userId: string
  name: string
  originalDbml: string
  resultDbml?: string
  status: 'awaiting_decisions' | 'completed'
  aiStatus: 'ok' | 'failed'
  tableCount: number
  createdAt: string       // ISO
  completedAt?: string
  findings: Finding[]     // by severity; the UI does not sort them
}

// what listReviews() returns
interface ReviewSummary {
  id: string
  name: string
  status: Review['status']
  tableCount: number
  findingCount: number
  createdAt: string
}
```

### Store

`src/context/AppContext.tsx` uses `useReducer` and a `useSessionStorage` hook. On first load it is filled from `src/mocks/seed.ts`; every dispatch is saved to `sessionStorage`. If the stored data cannot be read, start again from the seed.

Pages never use the mocks directly. They call these async actions from the context, which match section 7 of the SRS, so that later only their bodies change to `fetch`:

| Action | API method |
| --- | --- |
| `login(email, password)`, `logout()` | `POST /api/auth/login`, `/logout` |
| `createReview({ name, dbml })` | `POST /api/reviews` |
| `listReviews()`, `getReview(id)` | `GET /api/reviews`, `/:id` |
| `applyDecisions(id, decisions)` | `POST /api/reviews/:id/decisions` |
| `retryAnalysis(id)` | `POST /api/reviews/:id/retry-analysis` |
| `deleteReview(id)` | `DELETE /api/reviews/:id` |

Failed actions throw `ApiError` with `status` (400, 401, 404, 409, 429), `code`, and `line` and `column` for syntax errors.

Accept and reject clicks are a local draft kept in the store, so a page reload does not lose them. They are sent only on Apply.

### Seed

- Users: `demo@example.com` and `second@example.com`, both with the password `demo-password`. These are mock accounts, not real secrets.
- The first user has the four reviews from `MyReviews.dc.html`: same names, dates, counts and statuses. The `ReviewCompleted` one has 4 accepted, 1 rejected and 1 skipped patch. The `users, orders` one has `aiStatus: 'failed'` and 4 rule findings.
- The second user has no reviews.
- The example schema is `EXAMPLE` in `NewReview.dc.html`; its 7 findings are `FINDINGS` in `Main.dc.html`.

### Mocked review logic (`src/mocks/`)

This is not a DBML parser and must not become one.

1. Reject with an error: text over 100 KB; no line starting with `Table`; more than 50 tables; an unclosed `{` or `[` (syntax error with line and column); more than 10 reviews and retries by this user today (UTC). These checks come first: a wrong request must not start an analysis.
2. Wait about 2.5 seconds, so the loading state is visible.
3. An empty name is built from table names (INP-7).
4. If the text equals the example schema (ignoring spaces at line ends and at the end of the text), return its 7 findings.
5. For any other schema return no findings, so the review is completed at once (REV-8).
6. `retryAnalysis` waits, sets `aiStatus` to `ok` and adds the 3 AI findings.

Applying decisions produces a real result. Each example patch has line edits against the original text. Accepted edits are applied together, using original line numbers; the enum is inserted before the first table. Undecided patches become rejected. The diff is computed from the two texts, not stored.

## 6. Tasks

For every task:
- Do only this task. If something is unclear or missing, ask before guessing.
- `npm run lint` and `npm run build` pass without errors.
- At the end list what was done, what to check by hand and any deviation from the design. **Do not commit**; I review and commit.

### Task 1. Foundation

- Fonts, `theme.css`, base styles.
- Components without page logic: `AppHeader`, `Button`, `TextField`, `SeverityBadge`, `StatusBadge`, `ErrorBanner`, `EmptyState`, `Spinner`.
- All routes from section 4 with placeholder pages. The Not found page is complete.

Done when: the header matches the design, the active menu item is marked, every route opens, and an unknown address shows Not found, centered in the window.

### Task 2. Data and sign in

- `types.ts`, `AppContext`, `useSessionStorage`, `seed.ts`, all actions and the mocked logic from section 5.
- Sign in page without the background effect: form, generic error (AUTH-4), sign out, route protection.

Done when: both users can sign in; wrong credentials show one message and keep the email; pages are closed without a session; a reload keeps the session; after sign-out the Back button does not open a page.

### Task 3. New review and My reviews

- `CodeEditor`: line numbers, DBML colors over a real `textarea`, horizontal scrolling in sync, marked error line.
- New review: name, "Load example" only while the editor is empty, disabled "Review" for empty text, privacy notice, loading state with the scanning line, all error messages. After an error the name and text stay.
- After success open the new review. If the user has left the page meanwhile, save the review and do not redirect.
- My reviews: `DataTable`, newest first, whole row clickable through one real link on the name, hover, empty state.

Done when: the example creates a review that appears first in the list; each error can be triggered by hand; the second user sees the empty state.

### Task 4. Review

- `CodePanel`, `FindingCard`, `DiffView`, `ConfirmModal` (native `<dialog>`: Esc and Cancel close it, focus returns to the button).
- Awaiting decisions: findings by severity; selecting a card highlights its line and scrolls to it; clicking a mark in the code selects the card; accept, reject and a second click to undo; "Accept all", "Reject all"; live counters; "Apply N patches" or "Finish without patches"; the code panel and the action bar stay visible while scrolling (REV-1 to REV-3, REV-9).
- Completed: diff with old and new line numbers, cards that open, related diff lines marked, skipped reason, "Copy DBML" with "Copied" feedback, "Download .dbml" (REV-5 to REV-7). If nothing was accepted, show the unchanged schema and the text "No changes were applied."
- AI analysis failed: banner and Retry. No findings: its own layout.
- Another user's review shows Not found (AUTH-7).

Done when: AC-2 to AC-7 pass with the example schema; the result contains only accepted changes; copied and downloaded texts are the same; a reload before Apply keeps the decisions.

### Task 4a. Delete a review

- A bin icon at the end of each row of My reviews and a bin button before the other actions on the Review page (HIST-4). The icon does not open the review.
- The same confirmation in both places. It names the review and its date, because names can repeat.
- After deletion the list stays open; from the Review page the user goes to My reviews. The daily limit does not change.

Done when: a deleted review is gone from the list, its address shows Not found, and another user's review cannot be deleted.

### Task 5. Polish and check

- Sign in background: DBML text fills the window up to 3840 x 2160; the lens follows the pointer and stops over the form; the pointer is hidden only over the background. Without a mouse the lens stays in place. Pointer moves must not re-render React.
- Add "Run the frontend" to the root `README.md`: the single command to start, Node version and mock accounts.
- Go through the happy path and AC-1 to AC-7 and write `docs/06-frontend-check.md`: a table with step, result and issue, each issue marked **fixed** or **deferred** with a reason.
- Remove unused code and files.

Done when: the README steps work from a clean clone and the check document is complete.
