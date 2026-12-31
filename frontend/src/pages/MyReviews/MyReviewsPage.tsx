import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { BinIcon } from '../../components/BinIcon'
import { ButtonLink } from '../../components/Button'
import { type Column, DataTable } from '../../components/DataTable'
import { DeleteReviewModal } from '../../components/DeleteReviewModal'
import { EmptyState } from '../../components/EmptyState'
import { Page, PageHeading } from '../../components/Page'
import { StatusBadge } from '../../components/StatusBadge'
import { useApp } from '../../context/useApp'
import type { ReviewSummary } from '../../types'
import { formatDateTime } from '../../utils/format'
import styles from './MyReviewsPage.module.css'

const COLUMNS: Column<ReviewSummary>[] = [
  { header: 'Name', width: '30%', render: (review) => review.name },
  {
    header: 'Date',
    width: '23%',
    muted: true,
    render: (review) => formatDateTime(review.createdAt),
  },
  { header: 'Tables', width: '10%', align: 'right', render: (review) => review.tableCount },
  { header: 'Findings', width: '11%', align: 'right', render: (review) => review.findingCount },
  { header: 'Status', width: '18%', render: (review) => <StatusBadge status={review.status} /> },
]

const focusHeading = () => document.querySelector('h1')?.focus({ preventScroll: true })

export function MyReviewsPage() {
  const { state } = useLocation()
  const { listReviews, reviewsVersion } = useApp()
  const [reviews, setReviews] = useState<ReviewSummary[] | null>(null)
  const [deleting, setDeleting] = useState<ReviewSummary | null>(null)

  useEffect(() => {
    let current = true
    void listReviews().then((list) => {
      if (current) setReviews(list)
    })
    return () => {
      current = false
    }
  }, [listReviews, reviewsVersion])

  useEffect(() => {
    if (state?.afterDeletion) focusHeading()
  }, [state])

  const columns: Column<ReviewSummary>[] = [
    ...COLUMNS,
    {
      header: 'Actions',
      hideHeader: true,
      width: '8%',
      align: 'right',
      render: (review) => (
        <button
          type="button"
          className={styles.delete}
          aria-label={`Delete ${review.name}, ${formatDateTime(review.createdAt)}`}
          onClick={() => setDeleting(review)}
        >
          <BinIcon />
        </button>
      ),
    },
  ]

  return (
    <Page title="My reviews">
      <PageHeading title="My reviews">
        {reviews && reviews.length > 0 && <ButtonLink to="/reviews/new">New review</ButtonLink>}
      </PageHeading>
      {reviews && reviews.length > 0 && (
        <DataTable
          columns={columns}
          rows={reviews}
          rowKey={(review) => review.id}
          rowLink={(review) => `/reviews/${review.id}`}
        />
      )}
      {reviews?.length === 0 && (
        <section className={styles.empty}>
          <EmptyState
            title="No reviews yet"
            icon={<DocumentIcon />}
            action={<ButtonLink to="/reviews/new">Start a review</ButtonLink>}
          >
            Paste a DBML schema to get findings and patches.
          </EmptyState>
        </section>
      )}
      <DeleteReviewModal
        review={deleting}
        onClose={() => setDeleting(null)}
        onDeleted={focusHeading}
      />
    </Page>
  )
}

function DocumentIcon() {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 40 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={styles.icon}
    >
      <path d="M10 5h14l7 7v23H10zM24 5v7h7M15 20h11M15 26h7" />
    </svg>
  )
}
