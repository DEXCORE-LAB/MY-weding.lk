import { Mail, Phone } from 'lucide-react'
import { HOUSEHOLD_TEXTS as TEXTS } from '../constants/householdTexts'
import { SIDE_LABELS } from '../constants/guestOptions'
import type { Household } from '../types/guest'

// Read-only for now: edit, delete and the RSVP link come in the next steps
export default function HouseholdCard({ household }: { household: Household }) {
  const { name, side, guestCount, contactEmail, contactPhone, notes } = household
  const hasDetails = contactEmail || contactPhone || notes

  return (
    <li className="flex flex-col gap-3 rounded-card-sm border border-line-subtle bg-surface p-4">
      <div className="min-w-0">
        <h3 className="text-body font-semibold break-words text-fg">{name}</h3>
        <p className="text-small text-fg-secondary">
          {SIDE_LABELS[side]} · {TEXTS.guestCount(guestCount)}
        </p>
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
              <dd className="break-words whitespace-pre-line text-fg-secondary">{notes}</dd>
            </div>
          )}
        </dl>
      )}
    </li>
  )
}
