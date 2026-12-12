import { Clock } from 'lucide-react'
import type { RsvpInvitationResponse } from '../types/rsvp'
import { formatDateOnly } from '../utils/formatRsvpDates'
import DetailRow from './DetailRow'

type WeddingDetailsProps = {
  invitation: RsvpInvitationResponse
}

// Reply-by date, shown only while RSVPs are open
export default function WeddingDetails({ invitation }: WeddingDetailsProps) {
  const { rsvpDeadline, rsvpOpen } = invitation
  if (!rsvpOpen || !rsvpDeadline) return null

  return (
    <dl>
      <DetailRow icon={Clock} label="Please reply by">
        <time dateTime={rsvpDeadline}>{formatDateOnly(rsvpDeadline)}</time>
      </DetailRow>
    </dl>
  )
}
