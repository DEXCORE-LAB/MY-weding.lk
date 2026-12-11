import { CalendarDays, Clock, MapPin } from 'lucide-react'
import type { RsvpInvitationResponse } from '../types/rsvp'
import { formatDateOnly } from '../utils/formatRsvpDates'
import DetailRow from './DetailRow'

type WeddingDetailsProps = {
  invitation: RsvpInvitationResponse
}

// Couple names (the page h1), who the invitation is for, date, venue and reply-by date
export default function WeddingDetails({ invitation }: WeddingDetailsProps) {
  const { brideName, groomName, householdName, weddingDate, venue, rsvpDeadline, rsvpOpen } =
    invitation

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col items-center gap-2 text-center">
        <p className="text-label uppercase text-fg-brand">You&apos;re invited to the wedding of</p>
        {/* Script font only from sm: 48px is too wide for long names on a phone */}
        <h1 className="font-script text-h1 font-normal wrap-break-word text-fg-brand sm:text-script">
          {brideName} &amp; {groomName}
        </h1>
        <p className="text-body text-fg-secondary">Invitation for {householdName}</p>
      </header>

      <dl className="flex flex-col gap-4">
        <DetailRow icon={CalendarDays} label="Date">
          <time dateTime={weddingDate}>{formatDateOnly(weddingDate)}</time>
        </DetailRow>
        <DetailRow icon={MapPin} label="Venue">
          {venue}
        </DetailRow>
        {rsvpOpen && rsvpDeadline && (
          <DetailRow icon={Clock} label="Please reply by">
            <time dateTime={rsvpDeadline}>{formatDateOnly(rsvpDeadline)}</time>
          </DetailRow>
        )}
      </dl>
    </div>
  )
}
