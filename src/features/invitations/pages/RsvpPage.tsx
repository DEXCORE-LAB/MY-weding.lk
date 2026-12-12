import { useState } from 'react'
import { Link2Off } from 'lucide-react'
import { useParams } from 'react-router'
import FormAlert from '../../../components/form/FormAlert'
import PageContainer from '../../../components/layout/PageContainer'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import InvitationCard from '../components/InvitationCard'
import ReplyByBadge from '../components/ReplyByBadge'
import RsvpForm from '../components/RsvpForm'
import RsvpSummary from '../components/RsvpSummary'
import WeddingDetails from '../components/WeddingDetails'
import { useRsvp } from '../hooks/useRsvp'

// SMW-72 — guest RSVP page, opened from the link in an invitation (no login)
export default function RsvpPage() {
  const { token } = useParams()
  const { data, error, isError, isPending, refetch, isRefetching } = useRsvp(token)
  // Changing an earlier reply (form instead of summary)
  const [isEditing, setIsEditing] = useState(false)
  // Focus the new heading after the guest switches view, not on first load
  const [moveFocus, setMoveFocus] = useState(false)
  // Submit got 409 RSVP_CLOSED: the answers weren't saved
  const [closedOnSubmit, setClosedOnSubmit] = useState(false)

  const showView = (editing: boolean) => {
    setIsEditing(editing)
    setMoveFocus(true)
  }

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
    // Form while open and not answered yet (or changing answers); otherwise the summary
    const showForm = data.rsvpOpen && (data.lastRespondedAt === null || isEditing)
    content = (
      <div className="flex flex-col gap-12">
        <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
          <ReplyByBadge rsvpOpen={data.rsvpOpen} rsvpDeadline={data.rsvpDeadline} />
          <InvitationCard invitation={data} />
          <div className="rounded-card border border-line-subtle bg-surface p-6 shadow-card sm:p-8 dark:shadow-none">
            {closedOnSubmit && (
              <FormAlert className="mb-6">
                Your reply wasn&apos;t sent because replies for this wedding have just closed.
              </FormAlert>
            )}
            {showForm ? (
              <RsvpForm
                token={token}
                invitation={data}
                isEditing={isEditing}
                focusOnMount={moveFocus}
                onSaved={() => showView(false)}
                onCancel={() => showView(false)}
                onClosed={() => {
                  setClosedOnSubmit(true)
                  showView(false)
                }}
              />
            ) : (
              <RsvpSummary
                invitation={data}
                focusOnMount={moveFocus}
                onChangeAnswers={() => showView(true)}
              />
            )}
          </div>
        </div>
        <WeddingDetails invitation={data} />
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

      {content}
    </PageContainer>
  )
}
