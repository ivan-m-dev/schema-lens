import { useParams } from 'react-router'
import { Page, PageHeading } from '../../components/Page'

export function ReviewPage() {
  const { id } = useParams()

  return (
    <Page title="Review" wide>
      <PageHeading title={`Review ${id}`} />
    </Page>
  )
}
