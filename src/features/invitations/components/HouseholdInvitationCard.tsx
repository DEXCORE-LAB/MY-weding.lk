import { Phone, Send } from 'lucide-react'
import Button from '../../../components/ui/Button'
import ButtonLink from '../../../components/ui/ButtonLink'
import { ROUTES } from '../../../constants/routes'
import { HOUSEHOLD_TEXTS } from '../../guests/constants/householdTexts'
import type { Household } from '../../guests/types/guest'
import { INVITATION_TEXTS as TEXTS } from '../constants/invitationTexts'

type HouseholdInvitationCardProps = {
  household: Household
  onShare: () => void
}

export default function HouseholdInvitationCard({
  household,
  onShare,
}: HouseholdInvitationCardProps) {
  const { name, guestCount, contactPhone } = household

  return (
    <li className="flex flex-col gap-3 rounded-card-sm border border-line-subtle bg-surface p-4">
      <div>
        <h3 className="text-body font-semibold wrap-anywhere text-fg">{name}</h3>
        <p className="text-small text-fg-secondary">{HOUSEHOLD_TEXTS.guestCount(guestCount)}</p>
      </div>

      <p className="flex items-start gap-2 text-small text-fg">
        <Phone className="mt-0.5 size-3.5 shrink-0 text-fg-secondary" aria-hidden="true" />
        {contactPhone ? (
          <span>
            <span className="sr-only">{TEXTS.phone}: </span>
            {contactPhone}
          </span>
        ) : (
          <span className="text-fg-secondary">{TEXTS.noPhone}</span>
        )}
      </p>

      {/* At the bottom, so the buttons line up across a row of cards */}
      <div className="mt-auto flex flex-col items-start gap-2 pt-1">
        {guestCount > 0 ? (
          <Button leftIcon={<Send />} aria-label={TEXTS.shareFor(name)} onClick={onShare}>
            {TEXTS.share}
          </Button>
        ) : (
          <>
            <p className="text-small text-fg-secondary">{TEXTS.addGuestsFirst}</p>
            <ButtonLink
              to={ROUTES.COUPLE_GUESTS}
              variant="outline"
              aria-label={TEXTS.addGuestsFor(name)}
            >
              {TEXTS.goToGuests}
            </ButtonLink>
          </>
        )}
      </div>
    </li>
  )
}
