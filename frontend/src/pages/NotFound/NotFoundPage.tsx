import { ButtonLink } from '../../components/Button'
import { EmptyState } from '../../components/EmptyState'
import { Page } from '../../components/Page'

export function NotFoundPage() {
  return (
    <Page title="Page not found" centered>
      <EmptyState
        page
        title="Page not found"
        action={<ButtonLink to="/reviews">Go to My reviews</ButtonLink>}
      >
        This page does not exist, or you do not have access to it.
      </EmptyState>
    </Page>
  )
}
