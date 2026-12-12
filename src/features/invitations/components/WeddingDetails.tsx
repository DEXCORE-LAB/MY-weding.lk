import { useId } from 'react'
import { CalendarDays, Clock, Heart, MapPin } from 'lucide-react'
import type { RsvpInvitationResponse } from '../types/rsvp'
import { formatDayMonthYear, formatTime, formatWeekday } from '../utils/formatRsvpDates'
import { cn } from '../../../utils/cn'
import WeddingDetailCard from './WeddingDetailCard'

type WeddingDetailsProps = {
  invitation: RsvpInvitationResponse
}

// Fewer columns when a card is hidden, so the row has no gap
const gridClasses: Record<number, string> = {
  2: 'max-w-xl sm:grid-cols-2',
  3: 'sm:grid-cols-2 lg:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
}

// "Wedding details" cards; ceremony and reception are hidden when there is no data
export default function WeddingDetails({ invitation }: WeddingDetailsProps) {
  const { weddingDate, venue, ceremonyTime, ceremonyNote, receptionTime, receptionNote } =
    invitation
  const titleId = useId()

  const hasCeremony = Boolean(ceremonyTime || ceremonyNote)
  const hasReception = Boolean(receptionTime || receptionNote)
  const cardCount = 2 + Number(hasCeremony) + Number(hasReception)

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-6">
      <h2
        id={titleId}
        className="text-center font-script text-h1 font-normal text-fg-brand sm:text-script"
      >
        Wedding details
      </h2>
      <dl className={cn('mx-auto grid w-full grid-cols-1 gap-4', gridClasses[cardCount])}>
        <WeddingDetailCard
          icon={CalendarDays}
          label="Date"
          note={<time dateTime={weddingDate}>{formatDayMonthYear(weddingDate)}</time>}
        >
          {formatWeekday(weddingDate)}
        </WeddingDetailCard>
        {hasCeremony && (
          <WeddingDetailCard icon={Clock} label="Ceremony" note={ceremonyTime && ceremonyNote}>
            {ceremonyTime ? (
              <time dateTime={ceremonyTime}>{formatTime(ceremonyTime)}</time>
            ) : (
              ceremonyNote
            )}
          </WeddingDetailCard>
        )}
        {hasReception && (
          <WeddingDetailCard icon={Heart} label="Reception" note={receptionTime && receptionNote}>
            {receptionTime ? (
              <time dateTime={receptionTime}>{formatTime(receptionTime)}</time>
            ) : (
              receptionNote
            )}
          </WeddingDetailCard>
        )}
        <WeddingDetailCard icon={MapPin} label="Venue">
          {venue}
        </WeddingDetailCard>
      </dl>
    </section>
  )
}
