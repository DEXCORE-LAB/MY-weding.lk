import type { RsvpInvitationResponse } from '../types/rsvp'
import { formatDateOnly } from '../utils/formatRsvpDates'
import CouplePhoto from './CouplePhoto'

type InvitationCardProps = {
  invitation: RsvpInvitationResponse
}

// Top of the RSVP page: photo, couple names (the page h1), date and venue
export default function InvitationCard({ invitation }: InvitationCardProps) {
  const { brideName, groomName, householdName, weddingDate, venue, coupleImageUrl } = invitation

  return (
    // Two borders make the double gold frame
    <header className="rounded-card border border-accent bg-surface p-2 shadow-card dark:shadow-none">
      <div className="flex flex-col items-center gap-3 rounded-card-sm border border-accent px-4 py-8 text-center sm:px-8">
        <CouplePhoto brideName={brideName} groomName={groomName} imageUrl={coupleImageUrl} />
        <p className="mt-1 text-label uppercase text-fg-brand">
          You are invited to the wedding of
        </p>
        {/* Smaller on phones: 48px is too wide for long names */}
        <h1 className="max-w-full font-script text-h1 font-normal wrap-break-word text-fg-brand sm:text-script">
          {brideName} &amp; {groomName}
        </h1>
        <p className="max-w-full text-body wrap-break-word text-fg">
          <time dateTime={weddingDate}>{formatDateOnly(weddingDate)}</time> · {venue}
        </p>
        <p className="max-w-full text-small wrap-break-word text-fg-secondary">
          Invitation for {householdName}
        </p>
      </div>
    </header>
  )
}
