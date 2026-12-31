import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { House } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import ButtonLink from '../../../components/ui/ButtonLink'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import ListUpdateError from '../../../components/ui/ListUpdateError'
import PromoBanner from '../../../components/ui/PromoBanner'
import { ROUTES } from '../../../constants/routes'
import HouseholdListSkeleton from '../../guests/components/HouseholdListSkeleton'
import { HOUSEHOLD_TEXTS } from '../../guests/constants/householdTexts'
import { useHouseholds } from '../../guests/hooks/useHouseholds'
import type { Household } from '../../guests/types/guest'
import HouseholdInvitationCard from '../components/HouseholdInvitationCard'
import InvitationStatCards from '../components/InvitationStatCards'
import ShareInvitationModal from '../components/ShareInvitationModal'
import { INVITATION_TEXTS as TEXTS } from '../constants/invitationTexts'
import { useCoupleRsvps } from '../hooks/useCoupleRsvps'

// /couple/invitations (SMW-126): share each household's RSVP link.
// Households and guests are managed on /couple/guests; the link window is the same one
export default function InvitationsPage() {
  const households = useHouseholds()
  const { data } = households
  // Only for the card that counts the links
  const rsvps = useCoupleRsvps()
  const [sharing, setSharing] = useState<Household | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)

  const onGone = () => {
    // Closed right away: nothing behind an open modal can take the focus
    flushSync(() => setSharing(null))
    // The card goes away, and its button with it
    headingRef.current?.focus({ preventScroll: true })
  }

  let list
  if (households.isPending) {
    list = <HouseholdListSkeleton />
  } else if (!data) {
    list = (
      <ErrorState
        title={HOUSEHOLD_TEXTS.loadError}
        titleAs="h3"
        error={households.error}
        onRetry={households.refetch}
        isRetrying={households.isFetching}
      />
    )
  } else if (data.length === 0) {
    list = (
      <EmptyState
        icon={House}
        title={HOUSEHOLD_TEXTS.empty}
        description={TEXTS.emptyDescription}
        titleAs="h3"
        actionSlot={<ButtonLink to={ROUTES.COUPLE_GUESTS}>{TEXTS.goToGuests}</ButtonLink>}
      />
    )
  } else {
    list = (
      // grid-cols-1, so a very long name can't make the only column wider than the phone
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {data.map((household) => (
          <HouseholdInvitationCard
            key={household.id}
            household={household}
            onShare={() => setSharing(household)}
          />
        ))}
      </ul>
    )
  }

  return (
    <PageContainer className="flex flex-col gap-8 py-10">
      <title>Invitations – Start My Wedding</title>

      <PromoBanner
        titleAs="h1"
        eyebrow={TEXTS.eyebrow}
        title={TEXTS.title}
        description={TEXTS.intro}
      />

      {/* Couldn't load: the list below shows the error */}
      {(data || households.isPending) && (
        <InvitationStatCards
          households={data}
          rsvps={rsvps.data ?? (rsvps.isError ? null : undefined)}
        />
      )}

      <section aria-labelledby="invitation-households" className="flex flex-col gap-4">
        <h2
          id="invitation-households"
          ref={headingRef}
          tabIndex={-1}
          className="text-h3 text-fg outline-none"
        >
          {TEXTS.listHeading}
        </h2>

        {/* The last refresh failed, so what's on screen can be old */}
        {households.isError && data && (
          <ListUpdateError
            message={HOUSEHOLD_TEXTS.updateError}
            failures={households.errorUpdateCount}
            isRetrying={households.isFetching}
            onRetry={households.refetch}
            nextFocusRef={headingRef}
          />
        )}

        {list}
      </section>

      {sharing && (
        <ShareInvitationModal
          household={sharing}
          onClose={() => setSharing(null)}
          onGone={onGone}
        />
      )}
    </PageContainer>
  )
}
