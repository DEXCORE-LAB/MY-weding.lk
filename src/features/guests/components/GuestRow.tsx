import { GUEST_TEXTS as TEXTS } from '../constants/guestTexts'
import { SIDE_LABELS } from '../constants/guestOptions'
import type { Guest } from '../types/guest'
import GuestStatusBadge from './GuestStatusBadge'

// Read-only for now: edit and delete come in step 5
export default function GuestRow({ guest }: { guest: Guest }) {
  const { fullName, householdName, side, phone, email, rsvpStatus, tableLabel } = guest
  const contact = [phone, email].filter(Boolean).join(' · ')

  return (
    <li className="flex flex-wrap items-start gap-x-3 gap-y-2 rounded-card-sm border border-line-subtle bg-surface p-4 sm:flex-nowrap">
      <div className="min-w-0 flex-1">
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
    </li>
  )
}
