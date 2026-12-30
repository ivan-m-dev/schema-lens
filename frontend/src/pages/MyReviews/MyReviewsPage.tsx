import { useEffect, useState } from 'react'
import { ButtonLink } from '../../components/Button'
import { type Column, DataTable } from '../../components/DataTable'
import { EmptyState } from '../../components/EmptyState'
import { Page, PageHeading } from '../../components/Page'
import { StatusBadge } from '../../components/StatusBadge'
import { useApp } from '../../context/useApp'
import type { Review } from '../../types'
import { formatDateTime } from '../../utils/format'
import styles from './MyReviewsPage.module.css'

const COLUMNS: Column<Review>[] = [
  { header: 'Name', width: '34%', render: (review) => review.name },
  {
    header: 'Date',
    width: '24%',
    muted: true,
    render: (review) => formatDateTime(review.createdAt),
  },
  { header: 'Tables', width: '11%', align: 'right', render: (review) => review.tableCount },
  { header: 'Findings', width: '12%', align: 'right', render: (review) => review.findings.length },
  { header: 'Status', width: '19%', render: (review) => <StatusBadge status={review.status} /> },
]

export function MyReviewsPage() {
  const { listReviews, reviewsVersion } = useApp()
  const [reviews, setReviews] = useState<Review[] | null>(null)

  useEffect(() => {
    let current = true
    void listReviews().then((list) => {
      if (current) setReviews(list)
    })
    return () => {
      current = false
    }
  }, [listReviews, reviewsVersion])

  return (
    <Page title="My reviews">
      <PageHeading title="My reviews">
        {reviews && reviews.length > 0 && <ButtonLink to="/reviews/new">New review</ButtonLink>}
      </PageHeading>
      {reviews && reviews.length > 0 && (
        <DataTable
          columns={COLUMNS}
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
