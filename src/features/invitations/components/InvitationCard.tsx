import type { RsvpInvitationResponse } from '../types/rsvp'
import { formatDateOnly } from '../utils/formatRsvpDates'
import CoupleInitials from './CoupleInitials'

type InvitationCardProps = {
  invitation: RsvpInvitationResponse
}

// Smaller on phones: 48px is too wide for long names
const titleClasses =
  'max-w-full font-script text-h1 font-normal wrap-break-word text-fg-brand sm:text-script'

// Top of the RSVP page: couple names (the page h1), then date and venue when they are set
export default function InvitationCard({ invitation }: InvitationCardProps) {
  const { brideName, groomName, householdName, weddingDate, venueName } = invitation

  return (
    // Two borders make the double gold frame
    <header className="rounded-card border border-accent bg-surface p-2 shadow-card dark:shadow-none">
      <div className="flex flex-col items-center gap-3 rounded-card-sm border border-accent px-4 py-8 text-center sm:px-8">
        {brideName && groomName ? (
          <>
            <CoupleInitials brideName={brideName} groomName={groomName} />
            <p className="mt-1 text-label uppercase text-fg-brand">
              You are invited to the wedding of
            </p>
            <h1 className={titleClasses}>
              {brideName} &amp; {groomName}
            </h1>
          </>
        ) : (
          <h1 className={titleClasses}>You are invited to our wedding</h1>
        )}
        {(weddingDate || venueName) && (
          <p className="max-w-full text-body wrap-break-word text-fg">
            {weddingDate && <time dateTime={weddingDate}>{formatDateOnly(weddingDate)}</time>}
            {weddingDate && venueName && ' · '}
            {venueName}
          </p>
        )}
        <p className="max-w-full text-small wrap-break-word text-fg-secondary">
          Invitation for {householdName}
        </p>
      </div>
    </header>
  )
}
