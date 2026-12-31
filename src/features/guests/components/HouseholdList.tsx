import { useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { House, Plus } from 'lucide-react'
import Button from '../../../components/ui/Button'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import { HOUSEHOLD_TEXTS as TEXTS } from '../constants/householdTexts'
import { useHouseholds } from '../hooks/useHouseholds'
import type { Household } from '../types/guest'
import DeleteHouseholdModal from './DeleteHouseholdModal'
import HouseholdCard from './HouseholdCard'
import HouseholdListSkeleton from './HouseholdListSkeleton'
import HouseholdModal from './HouseholdModal'
import ListUpdateError from '../../../components/ui/ListUpdateError'
import RsvpLinkModal from './RsvpLinkModal'

type HouseholdListProps = {
  // Filters the guest list to this household
  onShowGuests: (householdId: number) => void
}

// All households, sorted by name (not paged)
export default function HouseholdList({ onShowGuests }: HouseholdListProps) {
  const headingId = useId()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const households = useHouseholds()
  const { data } = households
  // 'new' = the add form, null = closed
  const [editing, setEditing] = useState<Household | 'new' | null>(null)
  const pencilRef = useRef<HTMLButtonElement | null>(null)
  const [deleting, setDeleting] = useState<Household | null>(null)
  const [linkFor, setLinkFor] = useState<Household | null>(null)

  const onGone = () => {
    // Closed right away: nothing behind an open modal can take the focus
    flushSync(() => {
      setEditing(null)
      setDeleting(null)
      setLinkFor(null)
    })
    // The card goes away, and its buttons with it
    headingRef.current?.focus({ preventScroll: true })
  }

  const closeEdit = () => {
    const wasNew = editing === 'new'
    flushSync(() => setEditing(null))
    if (wasNew) return
    // A renamed household moves in the list (sorted by name) and can lose the focus
    const pencil = pencilRef.current
    if (pencil?.isConnected) pencil.focus()
    else headingRef.current?.focus({ preventScroll: true })
  }

  let list
  if (households.isPending) {
    list = <HouseholdListSkeleton />
  } else if (!data) {
    list = (
      <ErrorState
        title={TEXTS.loadError}
        titleAs="h3"
        error={households.error}
        onRetry={households.refetch}
        isRetrying={households.isFetching}
      />
    )
  } else if (data.length === 0) {
    // No button in here: it would vanish after the first save and lose the focus
    list = (
      <EmptyState
        icon={House}
        title={TEXTS.empty}
        description={TEXTS.emptyDescription}
        titleAs="h3"
      />
    )
  } else {
    list = (
      // grid-cols-1, so a long name or note can't make the only column wider than the phone
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {data.map((household) => (
          <HouseholdCard
            key={household.id}
            household={household}
            onEdit={(button) => {
              pencilRef.current = button
              setEditing(household)
            }}
            onDelete={() => setDeleting(household)}
            onShowGuests={() => onShowGuests(household.id)}
            onRsvpLink={() => setLinkFor(household)}
          />
        ))}
      </ul>
    )
  }

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-5 rounded-card border border-line-subtle bg-surface p-4 sm:p-6"
    >
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id={headingId}
            ref={headingRef}
            tabIndex={-1}
            className="text-h3 text-fg outline-none"
          >
            {TEXTS.heading}
          </h2>
          <Button leftIcon={<Plus />} onClick={() => setEditing('new')}>
            {TEXTS.add}
          </Button>
        </div>
        <p className="text-body text-fg-secondary">{TEXTS.intro}</p>
      </div>

      {/* The last refresh failed, so what's on screen can be old */}
      {households.isError && data && (
        <ListUpdateError
          message={TEXTS.updateError}
          failures={households.errorUpdateCount}
          isRetrying={households.isFetching}
          onRetry={households.refetch}
          nextFocusRef={headingRef}
        />
      )}

      {list}

      {editing && (
        <HouseholdModal
          household={editing === 'new' ? null : editing}
          onClose={closeEdit}
          onGone={onGone}
        />
      )}
      {linkFor && (
        <RsvpLinkModal household={linkFor} onClose={() => setLinkFor(null)} onGone={onGone} />
      )}
      {deleting && (
        // Long names wrap in the window too, like in RsvpLinkModal
        <div className="contents wrap-anywhere">
          <DeleteHouseholdModal
            household={deleting}
            onClose={() => setDeleting(null)}
            onGone={onGone}
          />
        </div>
      )}
    </section>
  )
}
