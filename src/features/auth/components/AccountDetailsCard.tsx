import { useId, useRef, type ReactNode } from 'react'
import { BadgeCheck, CircleAlert } from 'lucide-react'
import ErrorState from '../../../components/ui/ErrorState'
import ListUpdateError from '../../../components/ui/ListUpdateError'
import Loader from '../../../components/ui/Loader'
import Skeleton from '../../../components/ui/Skeleton'
import { useMe } from '../hooks/useMe'
import type { UserResponse } from '../types/auth'
import { formatPhone } from '../utils/formatPhone'

const gridClasses = 'grid gap-6 lg:grid-cols-2'

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <dt className="text-small text-fg-secondary">{label}</dt>
      <dd className="text-body font-medium break-words text-fg">{children}</dd>
    </div>
  )
}

function AccountFields({ me }: { me: UserResponse }) {
  return (
    <dl className={gridClasses}>
      {me.brideName && me.groomName ? (
        <>
          <Field label="Bride">{me.brideName}</Field>
          <Field label="Groom">{me.groomName}</Field>
        </>
      ) : (
        // Accounts from before SMW-94 only have one name
        <Field label="Name">{me.fullName}</Field>
      )}
      <Field label="Email">
        <span className="break-all">{me.email}</span>
        <span className="mt-1 flex items-center gap-1.5 text-small text-fg-secondary">
          {me.emailVerified ? (
            <>
              <BadgeCheck className="size-4 shrink-0 text-success" aria-hidden="true" />
              Verified
            </>
          ) : (
            <>
              <CircleAlert className="size-4 shrink-0 text-warning" aria-hidden="true" />
              Not verified yet
            </>
          )}
        </span>
      </Field>
      <Field label="Phone">{me.phone ? formatPhone(me.phone) : 'Not added'}</Field>
    </dl>
  )
}

function AccountSkeleton() {
  return (
    <div>
      <Loader label="Loading your account details" className="sr-only" />
      <div className={gridClasses} aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex flex-col gap-2">
            <Skeleton className="h-3 w-20 rounded-pill" />
            <Skeleton className="h-4 w-40 rounded-pill" />
          </div>
        ))}
      </div>
    </div>
  )
}

// Read-only: there's no endpoint to change these yet
export default function AccountDetailsCard() {
  const headingId = useId()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const me = useMe()

  let content
  if (me.data) {
    content = <AccountFields me={me.data} />
  } else if (me.isError) {
    content = (
      <ErrorState
        title="Couldn't load your account details"
        titleAs="h3"
        error={me.error}
        onRetry={me.refetch}
        isRetrying={me.isFetching}
      />
    )
  } else {
    content = <AccountSkeleton />
  }

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-6 rounded-card border border-line-subtle bg-surface p-4 sm:p-6"
    >
      <h2
        id={headingId}
        ref={headingRef}
        tabIndex={-1}
        className="text-h3 text-fg outline-none"
      >
        Account details
      </h2>
      {/* The last refresh failed, so what's on screen can be old */}
      {me.isError && me.data && (
        <ListUpdateError
          message="Couldn't update your account details."
          failures={me.errorUpdateCount}
          isRetrying={me.isFetching}
          onRetry={me.refetch}
          nextFocusRef={headingRef}
        />
      )}
      {content}
    </section>
  )
}
