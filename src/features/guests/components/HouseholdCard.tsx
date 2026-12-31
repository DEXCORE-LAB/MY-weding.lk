import { Link2, Mail, Pencil, Phone, Trash2, Users } from 'lucide-react'
import Button from '../../../components/ui/Button'
import { GUEST_TEXTS } from '../constants/guestTexts'
import { HOUSEHOLD_TEXTS as TEXTS } from '../constants/householdTexts'
import { RSVP_LINK_TEXTS } from '../constants/rsvpLinkTexts'
import { SIDE_LABELS } from '../constants/guestOptions'
import type { Household } from '../types/guest'

type HouseholdCardProps = {
  household: Household
  // Gets the pencil button, for the focus afterwards
  onEdit: (button: HTMLButtonElement) => void
  onDelete: () => void
  onShowGuests: () => void
  onRsvpLink: () => void
}

export default function HouseholdCard({
  household,
  onEdit,
  onDelete,
  onShowGuests,
  onRsvpLink,
}: HouseholdCardProps) {
  const { name, side, guestCount, contactEmail, contactPhone, notes } = household
  const hasDetails = contactEmail || contactPhone || notes

  return (
    <li className="flex flex-col gap-3 rounded-card-sm border border-line-subtle bg-surface p-4">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-body font-semibold wrap-anywhere text-fg">{name}</h3>
          <p className="text-small text-fg-secondary">
            {SIDE_LABELS[side]} · {TEXTS.guestCount(guestCount)}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button
            iconOnly
            variant="secondary"
            aria-label={TEXTS.edit(name)}
            onClick={(event) => onEdit(event.currentTarget)}
          >
            <Pencil aria-hidden="true" />
          </Button>
          <Button iconOnly variant="secondary" aria-label={TEXTS.delete(name)} onClick={onDelete}>
            <Trash2 aria-hidden="true" />
          </Button>
        </div>
      </div>

      {hasDetails && (
        <dl className="flex flex-col gap-1.5 text-small text-fg">
          {contactEmail && (
            <div className="flex items-start gap-2">
              <dt>
                <Mail className="mt-0.5 size-3.5 shrink-0 text-fg-secondary" aria-hidden="true" />
                <span className="sr-only">{TEXTS.email}</span>
              </dt>
              {/* Long addresses wrap anywhere instead of pushing the card wider */}
              <dd className="min-w-0 break-all">{contactEmail}</dd>
            </div>
          )}
          {contactPhone && (
            <div className="flex items-start gap-2">
              <dt>
                <Phone className="mt-0.5 size-3.5 shrink-0 text-fg-secondary" aria-hidden="true" />
                <span className="sr-only">{TEXTS.phone}</span>
              </dt>
              <dd>{contactPhone}</dd>
            </div>
          )}
          {/* In full, with the couple's own line breaks */}
          {notes && (
            <div>
              <dt className="sr-only">{TEXTS.notes}</dt>
              <dd className="wrap-anywhere whitespace-pre-line text-fg-secondary">{notes}</dd>
            </div>
          )}
        </dl>
      )}

      {/* At the bottom, so the buttons line up across a row of cards */}
      <div className="mt-auto flex flex-wrap gap-2 pt-1">
        <Button
          variant="outline"
          leftIcon={<Link2 />}
          aria-label={RSVP_LINK_TEXTS.openFor(name)}
          onClick={onRsvpLink}
        >
          {RSVP_LINK_TEXTS.open}
        </Button>
        {guestCount > 0 && (
          <Button
            variant="outline"
            leftIcon={<Users />}
            aria-label={GUEST_TEXTS.showGuestsOf(name)}
            onClick={onShowGuests}
          >
            {GUEST_TEXTS.showGuests}
          </Button>
        )}
      </div>
    </li>
  )
}
