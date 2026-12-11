import { Link2Off } from 'lucide-react'
import { useParams } from 'react-router'
import PageContainer from '../../../components/layout/PageContainer'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import RsvpSummary from '../components/RsvpSummary'
import WeddingDetails from '../components/WeddingDetails'
import { useRsvp } from '../hooks/useRsvp'

// SMW-72 — guest RSVP page, opened from the link in an invitation (no login)
export default function RsvpPage() {
  const { token } = useParams()
  const { data, error, isError, isPending, refetch, isRefetching } = useRsvp(token)

  // Loading and error states have no visible h1 (EmptyState/ErrorState only allow h2/h3)
  const hiddenTitle = <h1 className="sr-only">Wedding RSVP</h1>

  let content
  if (!token || getErrorStatus(error) === 404) {
    content = (
      <>
        {hiddenTitle}
        <EmptyState
          icon={Link2Off}
          title="This invitation link isn't valid"
          description="Check that you opened the full link from your invitation, or ask the couple to send it again."
        />
      </>
    )
  } else if (isError) {
    content = (
      <>
        {hiddenTitle}
        <ErrorState
          title="We couldn't load your invitation"
          error={error}
          onRetry={refetch}
          isRetrying={isRefetching}
        />
      </>
    )
  } else if (isPending) {
    content = (
      <>
        {hiddenTitle}
        <Loader centered size="lg" label="Loading your invitation…" showLabel />
      </>
    )
  } else {
    // Answered or closed: read-only summary; otherwise the form (step 5)
    const showSummary = !data.rsvpOpen || data.lastRespondedAt !== null
    content = (
      <div className="rounded-card border border-line-subtle bg-surface p-6 shadow-card sm:p-8 dark:shadow-none">
        <WeddingDetails invitation={data} />
        {showSummary && (
          <RsvpSummary invitation={data} className="mt-8 border-t border-line-subtle pt-8" />
        )}
        {/* TODO(M4): answer form when open and not answered yet (step 5) */}
      </div>
    )
  }

  return (
    <PageContainer className="flex flex-1 flex-col py-10">
      {/* React 19 moves these into <head>; removed again when the page unmounts */}
      <title>RSVP – Start My Wedding</title>
      {/* Private link: keep it out of search engines and out of Referer headers */}
      <meta name="robots" content="noindex, nofollow" />
      <meta name="referrer" content="no-referrer" />

      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col">{content}</div>
    </PageContainer>
  )
}
