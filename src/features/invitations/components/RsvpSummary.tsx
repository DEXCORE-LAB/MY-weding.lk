import { useId } from 'react'
import { CircleCheck, Lock, Pencil } from 'lucide-react'
import Button from '../../../components/ui/Button'
import { useFocusOnMount } from '../hooks/useFocusOnMount'
import type { RsvpInvitationResponse } from '../types/rsvp'
import { formatDateOnly, formatDateTime } from '../utils/formatRsvpDates'
import RsvpStatusBadge from './RsvpStatusBadge'

type RsvpSummaryProps = {
  invitation: RsvpInvitationResponse
  focusOnMount: boolean
  // Shown only while RSVPs are open
  onChangeAnswers: () => void
}

// Read-only view of the household's answers: shown when answered or when RSVPs are closed
export default function RsvpSummary({
  invitation,
  focusOnMount,
  onChangeAnswers,
}: RsvpSummaryProps) {
  const { guests, message, lastRespondedAt, open, deadline } = invitation
  const titleId = useId()
  const titleRef = useFocusOnMount<HTMLHeadingElement>(focusOnMount)

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 id={titleId} ref={titleRef} tabIndex={-1} className="text-h3 text-fg outline-none">
          Your reply
        </h2>
        {lastRespondedAt && (
          <p className="text-small text-fg-secondary">
            Sent <time dateTime={lastRespondedAt}>{formatDateTime(lastRespondedAt)}</time> (Sri
            Lanka time)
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

      {message && (
        <div className="flex flex-col gap-1">
          <h3 className="text-h4 text-fg">Your message</h3>
          {/* Keep the guest's line breaks */}
          <p className="text-body whitespace-pre-line wrap-break-word text-fg-secondary">
            {message}
          </p>
        </div>
      )}

      <div className="flex items-start gap-3 rounded-card-sm bg-subtle px-4 py-3 text-body">
        {/* Icon box is one line tall, so it lines up with the first line */}
        <span className="flex h-lh shrink-0 items-center">
          {open ? (
            <CircleCheck className="size-4.5 text-success" aria-hidden="true" />
          ) : (
            <Lock className="size-4.5 text-fg-secondary" aria-hidden="true" />
          )}
        </span>
        <p className="text-fg">
          {open ? (
            <>
              Thank you for replying! You can change your answers{' '}
              {deadline ? (
                <>
                  until <time dateTime={deadline}>{formatDateOnly(deadline)}</time>.
                </>
              ) : (
                'at any time.'
              )}
            </>
          ) : lastRespondedAt ? (
            'Replies for this wedding are closed. If your plans change, please contact the couple directly.'
          ) : (
            'The date to reply by has passed, so you can no longer reply here. Please contact the couple directly.'
          )}
        </p>
      </div>
      {/* Full width on mobile like the form buttons, own width from sm */}
      {open && (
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
