import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { House, MailOpen } from 'lucide-react'
import { useSearchParams } from 'react-router'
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
import HouseholdRsvpCard from '../components/HouseholdRsvpCard'
import RsvpFilterChips from '../components/RsvpFilterChips'
import RsvpStatCards from '../components/RsvpStatCards'
import ShareInvitationModal from '../components/ShareInvitationModal'
import { RSVP_MANAGEMENT_TEXTS as TEXTS } from '../constants/rsvpManagementTexts'
import { useCoupleRsvps } from '../hooks/useCoupleRsvps'
import {
  countReplies,
  filterHouseholds,
  parseRsvpFilter,
  type RsvpFilter,
} from '../utils/householdReplies'

// /couple/rsvp (SMW-127): who replied, who didn't, and the households' messages.
// Answers are changed on /couple/guests; sharing uses the same window as /couple/invitations
export default function RsvpManagementPage() {
  const rsvps = useCoupleRsvps()
  // Only for the share window, which needs the phone number
  const households = useHouseholds()
  // In the URL (?status=replied), so Back from the guest list keeps it
  const [searchParams, setSearchParams] = useSearchParams()
  const filter = parseRsvpFilter(searchParams.get('status'))
  const [sharing, setSharing] = useState<Household | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)

  const setFilter = (next: RsvpFilter) =>
    setSearchParams(next === 'all' ? {} : { status: next }, { preventScrollReset: true })

  const showAll = () => {
    // The button goes away with the empty state
    headingRef.current?.focus({ preventScroll: true })
    setFilter('all')
  }

  const onGone = () => {
    // Closed right away: nothing behind an open modal can take the focus
    flushSync(() => setSharing(null))
    // The card goes away, and its button with it
    headingRef.current?.focus({ preventScroll: true })
  }

  const retry = () => {
    if (rsvps.isError) void rsvps.refetch()
    if (households.isError) void households.refetch()
  }

  const { data } = rsvps
  const { replied, total } = countReplies(data ?? [])

  let list
  if (rsvps.isPending || households.isPending) {
    list = <HouseholdListSkeleton />
  } else if (!data) {
    list = (
      <ErrorState
        title={TEXTS.loadError}
        titleAs="h3"
        error={rsvps.error}
        onRetry={retry}
        isRetrying={rsvps.isFetching}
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
    const shown = filterHouseholds(data, filter)
    let cards
    if (shown.length > 0) {
      cards = (
        // grid-cols-1, so a very long word can't make the only column wider than the phone
        <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2 xl:grid-cols-3">
          {shown.map((rsvp) => {
            const household = households.data?.find(({ id }) => id === rsvp.householdId)
            return (
              <HouseholdRsvpCard
                key={rsvp.householdId}
                household={rsvp}
                filter={filter}
                onShare={household && (() => setSharing(household))}
              />
            )
          })}
        </ul>
      )
    } else {
      let title: string = TEXTS.noneReplied
      let description: string = TEXTS.noneRepliedDescription
      if (total === 0) {
        title = TEXTS.noGuestsAnywhere
        description = TEXTS.noGuestsAnywhereDescription
      } else if (filter === 'not-replied') {
        title = TEXTS.noneWaiting
        description = TEXTS.noneWaitingDescription
      }
      cards = (
        <EmptyState
          icon={MailOpen}
          title={title}
          description={description}
          titleAs="h3"
          action={{ label: TEXTS.showAll, onClick: showAll }}
        />
      )
    }

    list = (
      <>
        {total > 0 && (
          <div className="flex flex-col gap-1">
            <p className="text-h4 text-fg">{TEXTS.replyCount(replied, total)}</p>
            {replied === 0 && <p className="text-body text-fg-secondary">{TEXTS.noReplies}</p>}
          </div>
        )}
        <RsvpFilterChips value={filter} onChange={setFilter} />
        {cards}
      </>
    )
  }

  return (
    <PageContainer className="flex flex-col gap-8 py-10">
      <title>RSVPs – Start My Wedding</title>

      <PromoBanner
        titleAs="h1"
        eyebrow={TEXTS.eyebrow}
        title={TEXTS.title}
        description={TEXTS.intro}
      />

      {/* Couldn't load: the list below shows the error */}
      {(data || rsvps.isPending) && <RsvpStatCards households={data} />}

      <section aria-labelledby="rsvp-households" className="flex flex-col gap-4">
        <h2
          id="rsvp-households"
          ref={headingRef}
          tabIndex={-1}
          className="text-h3 text-fg outline-none"
        >
          {TEXTS.listHeading}
        </h2>

        {/* A refresh failed, or the phone numbers didn't load (then there's no share button) */}
        {data && (rsvps.isError || households.isError) && (
          <ListUpdateError
            message={TEXTS.updateError}
            failures={rsvps.errorUpdateCount + households.errorUpdateCount}
            isRetrying={rsvps.isFetching || households.isFetching}
            onRetry={retry}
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
