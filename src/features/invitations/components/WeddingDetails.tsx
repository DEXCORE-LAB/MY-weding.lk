import { useId } from 'react'
import { CalendarDays, MapPin } from 'lucide-react'
import type { RsvpInvitationResponse } from '../types/rsvp'
import { formatDayMonthYear, formatWeekday } from '../utils/formatRsvpDates'
import { cn } from '../../../utils/cn'
import WeddingDetailCard from './WeddingDetailCard'

type WeddingDetailsProps = {
  invitation: RsvpInvitationResponse
}

// "Wedding details" cards; each one is hidden until the couple sets it
export default function WeddingDetails({ invitation }: WeddingDetailsProps) {
  const { weddingDate, venueName } = invitation
  const titleId = useId()

  if (!weddingDate && !venueName) return null

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-6">
      <h2
        id={titleId}
        className="text-center font-script text-h1 font-normal text-fg-brand sm:text-script"
      >
        Wedding details
      </h2>
      <dl
        className={cn(
          'mx-auto grid w-full grid-cols-1 gap-4',
          weddingDate && venueName ? 'max-w-xl sm:grid-cols-2' : 'max-w-xs',
        )}
      >
        {weddingDate && (
          <WeddingDetailCard
            icon={CalendarDays}
            label="Date"
            note={<time dateTime={weddingDate}>{formatDayMonthYear(weddingDate)}</time>}
          >
            {formatWeekday(weddingDate)}
          </WeddingDetailCard>
        )}
        {venueName && (
          <WeddingDetailCard icon={MapPin} label="Venue">
            {venueName}
          </WeddingDetailCard>
        )}
      </dl>
    </section>
  )
}
