import StatCard from '../../../components/ui/StatCard'
import { RSVP_STATUS_LABELS } from '../../guests/constants/guestOptions'
import type { RsvpStatus } from '../../guests/types/guest'
import { RSVP_MANAGEMENT_TEXTS as TEXTS } from '../constants/rsvpManagementTexts'
import type { HouseholdRsvp } from '../types/householdRsvp'
import { countAnswers } from '../utils/householdReplies'

const CARDS: RsvpStatus[] = ['ACCEPTED', 'DECLINED', 'MAYBE', 'PENDING']

// How many guests gave each answer (SMW-151). Same data as the list below, so they always agree
export default function RsvpStatCards({
  households,
}: {
  // undefined = still loading
  households?: HouseholdRsvp[]
}) {
  const answers = households && countAnswers(households)

  return (
    <section aria-label={TEXTS.summaryLabel} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {CARDS.map((status) => (
        <StatCard
          key={status}
          label={RSVP_STATUS_LABELS[status]}
          value={answers?.counts[status].toLocaleString('en-LK')}
          note={
            // No guests: just the zeros, there's no share to show
            answers &&
            answers.total > 0 &&
            TEXTS.shareOfGuests(answers.counts[status], answers.total)
          }
        />
      ))}
    </section>
  )
}
