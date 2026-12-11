import { Link2Off } from 'lucide-react'
import { useParams } from 'react-router'
import PageContainer from '../../../components/layout/PageContainer'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { useRsvp } from '../hooks/useRsvp'

// SMW-72 — guest RSVP page, opened from the link in an invitation (no login)
export default function RsvpPage() {
  const { token } = useParams()
  const { data, error, isError, isPending, refetch, isRefetching } = useRsvp(token)

  let content
  if (!token || getErrorStatus(error) === 404) {
    content = (
      <EmptyState
        icon={Link2Off}
        title="This invitation link isn't valid"
        description="Check that you opened the full link from your invitation, or ask the couple to send it again."
      />
    )
  } else if (isError) {
    content = (
      <ErrorState
        title="We couldn't load your invitation"
        error={error}
        onRetry={refetch}
        isRetrying={isRefetching}
      />
    )
  } else if (isPending) {
    content = <Loader centered size="lg" label="Loading your invitation…" showLabel />
  } else {
    // TODO(M4): invitation details + answer form (step 4)
    content = (
      <h2 className="text-h3 text-fg">
        {data.brideName} &amp; {data.groomName}
      </h2>
    )
  }

  return (
    <PageContainer className="flex flex-1 flex-col py-10">
      {/* React 19 moves these into <head>; removed again when the page unmounts */}
      <title>RSVP – Start My Wedding</title>
      {/* Private link: keep it out of search engines and out of Referer headers */}
      <meta name="robots" content="noindex, nofollow" />
      <meta name="referrer" content="no-referrer" />

      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col">
        <h1 className="sr-only">Wedding RSVP</h1>
        {content}
      </div>
    </PageContainer>
  )
}
