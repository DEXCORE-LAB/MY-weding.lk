import { useId } from 'react'
import { CircleCheck, Lock, Pencil } from 'lucide-react'
import Button from '../../../components/ui/Button'
import { useFocusOnMount } from '../hooks/useFocusOnMount'
import type { RsvpInvitationResponse } from '../types/rsvp'
import { formatDateOnly, formatDateTime } from '../utils/formatRsvpDates'
import { cn } from '../../../utils/cn'
import RsvpStatusBadge from './RsvpStatusBadge'

type RsvpSummaryProps = {
  invitation: RsvpInvitationResponse
  focusOnMount: boolean
  // Shown only while RSVPs are open
  onChangeAnswers: () => void
  // Layout only
  className?: string
}

// Read-only view of the household's answers: shown when answered or when RSVPs are closed
export default function RsvpSummary({
  invitation,
  focusOnMount,
  onChangeAnswers,
  className,
}: RsvpSummaryProps) {
  const { guests, rsvpMessage, lastRespondedAt, rsvpOpen, rsvpDeadline } = invitation
  const titleId = useId()
  const titleRef = useFocusOnMount<HTMLHeadingElement>(focusOnMount)

  return (
    <section aria-labelledby={titleId} className={cn('flex flex-col gap-5', className)}>
      <div className="flex flex-col gap-1">
        <h2 id={titleId} ref={titleRef} tabIndex={-1} className="text-h3 text-fg outline-none">
          Your reply
        </h2>
        {lastRespondedAt && (
          <p className="text-small text-fg-secondary">
            Sent <time dateTime={lastRespondedAt}>{formatDateTime(lastRespondedAt)}</time>
          </p>
        )}
      </div>

      <ul className="flex flex-col divide-y divide-line-subtle">
        {guests.map((guest) => (
          <li key={guest.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
            <span className="min-w-0 text-body font-medium wrap-break-word text-fg">
              {guest.fullName}
            </span>
            <RsvpStatusBadge status={guest.rsvpStatus} />
          </li>
        ))}
      </ul>

      {rsvpMessage && (
        <div className="flex flex-col gap-1">
          <h3 className="text-h4 text-fg">Your message</h3>
          {/* Keep the guest's line breaks */}
          <p className="text-body whitespace-pre-line wrap-break-word text-fg-secondary">
            {rsvpMessage}
          </p>
        </div>
      )}

      <div className="flex items-start gap-3 rounded-card-sm bg-subtle px-4 py-3 text-body">
        {/* Icon box is one line tall, so it lines up with the first line */}
        <span className="flex h-lh shrink-0 items-center">
          {rsvpOpen ? (
            <CircleCheck className="size-4.5 text-success" aria-hidden="true" />
          ) : (
            <Lock className="size-4.5 text-fg-secondary" aria-hidden="true" />
          )}
        </span>
        <p className="text-fg">
          {rsvpOpen ? (
            <>
              Thank you for replying! You can change your answers{' '}
              {rsvpDeadline ? (
                <>
                  until <time dateTime={rsvpDeadline}>{formatDateOnly(rsvpDeadline)}</time>.
                </>
              ) : (
                'at any time.'
              )}
            </>
          ) : (
            'Replies for this wedding are closed. If your plans change, please contact the couple directly.'
          )}
        </p>
      </div>
      {/* Full width on mobile like the form buttons, own width from sm */}
      {rsvpOpen && (
        <Button
          variant="outline"
          leftIcon={<Pencil />}
          onClick={onChangeAnswers}
          className="w-full sm:w-auto sm:self-start"
        >
          Change my answers
        </Button>
      )}
    </section>
  )
}
