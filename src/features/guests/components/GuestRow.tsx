import { Pencil, Trash2 } from 'lucide-react'
import Button from '../../../components/ui/Button'
import { GUEST_TEXTS as TEXTS } from '../constants/guestTexts'
import { SIDE_LABELS } from '../constants/guestOptions'
import type { Guest } from '../types/guest'
import GuestStatusBadge from './GuestStatusBadge'

type GuestRowProps = {
  guest: Guest
  // Gets the pencil button, for the focus afterwards
  onEdit: (button: HTMLButtonElement) => void
  onDelete: () => void
}

// The buttons go under the text on a phone
export default function GuestRow({ guest, onEdit, onDelete }: GuestRowProps) {
  const { fullName, householdName, side, rsvpStatus, tableLabel } = guest

  return (
    <li className="flex flex-wrap items-start gap-x-3 gap-y-2 py-4 first:pt-0 last:pb-0 sm:flex-nowrap sm:items-center">
      <div className="min-w-0 flex-1 basis-full sm:basis-auto">
        <h3 className="text-body font-semibold wrap-anywhere text-fg">{fullName}</h3>
        <p className="text-small wrap-anywhere text-fg-secondary">
          {householdName} · {SIDE_LABELS[side]}
          {tableLabel && (
            <>
              {' · '}
              <span className="sr-only">{TEXTS.table}: </span>
              {tableLabel}
            </>
          )}
        </p>
      </div>

      <GuestStatusBadge status={rsvpStatus} />

      <div className="ml-auto flex shrink-0 gap-2 sm:ml-0">
        <Button
          iconOnly
          variant="secondary"
          aria-label={TEXTS.edit(fullName)}
          onClick={(event) => onEdit(event.currentTarget)}
        >
          <Pencil aria-hidden="true" />
        </Button>
        <Button iconOnly variant="secondary" aria-label={TEXTS.delete(fullName)} onClick={onDelete}>
          <Trash2 aria-hidden="true" />
        </Button>
      </div>
    </li>
  )
}
