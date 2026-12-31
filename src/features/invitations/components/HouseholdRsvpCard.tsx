import { CalendarClock, Link2Off, Pencil, Send, TriangleAlert } from 'lucide-react'
import Button from '../../../components/ui/Button'
import ButtonLink from '../../../components/ui/ButtonLink'
import { ROUTES } from '../../../constants/routes'
import GuestStatusBadge from '../../guests/components/GuestStatusBadge'
import { INVITATION_TEXTS } from '../constants/invitationTexts'
import { RSVP_MANAGEMENT_TEXTS as TEXTS } from '../constants/rsvpManagementTexts'
import type { HouseholdRsvp } from '../types/householdRsvp'
import { formatDateTime } from '../utils/formatRsvpDates'
import {
  answeredCount,
  guestsToShow,
  replyState,
  type RsvpFilter,
} from '../utils/householdReplies'
import { isDeadlinePassed } from '../utils/invitationMessage'

type HouseholdRsvpCardProps = {
  household: HouseholdRsvp
  // Under "Not replied" the card lists only the guests we still wait for
  filter: RsvpFilter
  // Missing while the household's contact details aren't loaded
  onShare?: () => void
}

function replyText(household: HouseholdRsvp) {
  const state = replyState(household)
  if (state === 'no-guests') return TEXTS.addGuestsFirst
  if (state === 'replied') return TEXTS.replied
  if (state === 'not-replied') return TEXTS.noReply
  return TEXTS.partlyReplied(answeredCount(household), household.guests.length)
}

function LinkStatus({ hasLink, deadline }: Pick<HouseholdRsvp, 'hasLink' | 'deadline'>) {
  if (deadline && isDeadlinePassed(deadline)) {
    return (
      <p className="flex items-start gap-2 rounded-card-sm border border-warning bg-warning-bg px-3 py-2 text-small font-medium text-fg">
        <TriangleAlert className="mt-0.5 size-3.5 shrink-0 text-warning" aria-hidden="true" />
        {TEXTS.deadlinePassed(deadline)}
      </p>
    )
  }
  const Icon = hasLink ? CalendarClock : Link2Off
  const text = deadline ? TEXTS.replyBy(deadline) : TEXTS.noDeadline

  return (
    <p className="flex items-start gap-2 text-small text-fg-secondary">
      <Icon className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
      {hasLink ? text : TEXTS.noLink}
    </p>
  )
}

export default function HouseholdRsvpCard({ household, filter, onShare }: HouseholdRsvpCardProps) {
  const { householdId, householdName, hasLink, deadline, lastRespondedAt, message, guests } =
    household
  const shownGuests = guestsToShow(household, filter)
  const guestListUrl = `${ROUTES.COUPLE_GUESTS}?household=${householdId}`

  return (
    <li className="flex min-w-0 flex-col gap-3 rounded-card-sm border border-line-subtle bg-surface p-4">
      <div>
        <h3 className="text-body font-semibold wrap-anywhere text-fg">{householdName}</h3>
        <p className="text-small text-fg-secondary">{replyText(household)}</p>
      </div>

      <LinkStatus hasLink={hasLink} deadline={deadline} />

      {shownGuests.length > 0 && (
        <ul
          aria-label={
            filter === 'not-replied'
              ? TEXTS.waitingGuestsOf(householdName)
              : TEXTS.guestsOf(householdName)
          }
          className="flex flex-col divide-y divide-line-subtle"
        >
          {shownGuests.map((guest) => (
            <li key={guest.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <div className="min-w-0">
                <p className="text-body wrap-anywhere text-fg">{guest.fullName}</p>
                {/* The couple can also set an answer back to "No reply": that isn't an answer */}
                {guest.rsvpUpdatedBy === 'COUPLE' && guest.rsvpStatus !== 'PENDING' && (
                  <p className="text-small text-fg-secondary">{TEXTS.addedByYou}</p>
                )}
              </div>
              <GuestStatusBadge status={guest.rsvpStatus} />
            </li>
          ))}
        </ul>
      )}

      {/* Also when a guest still has no answer */}
      {message && (
        <div className="flex flex-col gap-1 rounded-card-sm bg-subtle px-3 py-2">
          <h4 className="text-small font-semibold text-fg">{TEXTS.message}</h4>
          {/* Plain text with the guest's own line breaks; a long word wraps anywhere */}
          <p className="text-body whitespace-pre-line wrap-anywhere text-fg">{message}</p>
        </div>
      )}

      {lastRespondedAt && (
        <p className="text-small text-fg-secondary">
          {TEXTS.lastReply}{' '}
          <time dateTime={lastRespondedAt}>{formatDateTime(lastRespondedAt)}</time>{' '}
          {TEXTS.sriLankaTime}
        </p>
      )}

      {/* At the bottom, so the buttons line up across a row of cards */}
      <div className="mt-auto flex flex-wrap gap-2 pt-1">
        {guests.length > 0 ? (
          <>
            {onShare && (
              <Button
                leftIcon={<Send />}
                aria-label={INVITATION_TEXTS.shareFor(householdName)}
                onClick={onShare}
              >
                {INVITATION_TEXTS.share}
              </Button>
            )}
            <ButtonLink
              to={guestListUrl}
              variant="outline"
              leftIcon={<Pencil />}
              aria-label={TEXTS.changeAnswersOf(householdName)}
            >
              {TEXTS.changeAnswers}
            </ButtonLink>
          </>
        ) : (
          <ButtonLink
            to={ROUTES.COUPLE_GUESTS}
            variant="outline"
            aria-label={INVITATION_TEXTS.addGuestsFor(householdName)}
          >
            {TEXTS.goToGuests}
          </ButtonLink>
        )}
      </div>
    </li>
  )
}
