import StatCard from '../../../components/ui/StatCard'
import { GUEST_TEXTS } from '../../guests/constants/guestTexts'
import type { Household } from '../../guests/types/guest'
import { countReachable } from '../../guests/utils/countReachable'
import { INVITATION_TEXTS as TEXTS } from '../constants/invitationTexts'
import type { HouseholdRsvp } from '../types/householdRsvp'
import { countGuests, countLinks } from '../utils/invitationCounts'

type InvitationStatCardsProps = {
  // undefined = still loading
  households?: Household[]
  // undefined = still loading; null = couldn't load, so that card is left out
  rsvps?: HouseholdRsvp[] | null
}

const number = (value: number) => value.toLocaleString('en-LK')

const ofTotal = (count: number, total: number) =>
  total === 0 ? '0' : `${number(count)} of ${number(total)}`

// Only numbers we really have (SMW-153): we can't know if an invitation was sent or opened
export default function InvitationStatCards({ households, rsvps }: InvitationStatCardsProps) {
  return (
    <section aria-label={TEXTS.summaryLabel} className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      <StatCard
        className="col-span-2 sm:col-span-1"
        label={TEXTS.totalGuests}
        value={households && number(countGuests(households))}
        note={households && GUEST_TEXTS.inHouseholds(households.length)}
      />
      <StatCard
        label={GUEST_TEXTS.readyToInvite}
        value={households && ofTotal(countReachable(households), households.length)}
        note={households && GUEST_TEXTS.readyNote}
      />
      {rsvps !== null && (
        <StatCard
          label={TEXTS.linksMade}
          value={rsvps && ofTotal(countLinks(rsvps), rsvps.length)}
          note={rsvps && TEXTS.linksNote}
        />
      )}
    </section>
  )
}
