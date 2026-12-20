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
  const { fullName, householdName, side, phone, email, rsvpStatus, tableLabel } = guest
  const contact = [phone, email].filter(Boolean).join(' · ')

  return (
    <li className="flex flex-wrap items-start gap-x-3 gap-y-2 rounded-card-sm border border-line-subtle bg-surface p-4 sm:flex-nowrap sm:items-center">
      <div className="min-w-0 flex-1 basis-full sm:basis-auto">
        <h3 className="text-body font-semibold break-words text-fg">{fullName}</h3>
        <p className="text-small break-words text-fg-secondary">
          {householdName} · {SIDE_LABELS[side]}
          {tableLabel && (
            <>
              {' · '}
              <span className="sr-only">{TEXTS.table}: </span>
              {tableLabel}
            </>
          )}
        </p>
        {/* Long emails wrap anywhere instead of pushing the row wider */}
        {contact && <p className="text-small break-all text-fg-secondary">{contact}</p>}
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
