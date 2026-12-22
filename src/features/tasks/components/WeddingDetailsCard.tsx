import { useId, useState } from 'react'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import Skeleton from '../../../components/ui/Skeleton'
import { useWeddingDetails } from '../hooks/useWeddingDetails'
import WeddingDetailsForm from './WeddingDetailsForm'

function WeddingFormSkeleton() {
  return (
    <div>
      <Loader label="Loading your wedding details" className="sr-only" />
      <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex flex-col gap-2">
            <Skeleton className="h-4 w-32 rounded-pill" />
            <Skeleton className="h-9 w-full rounded-input" />
          </div>
        ))}
      </div>
    </div>
  )
}

// The couple's wedding date and venue (SMW-120)
export default function WeddingDetailsCard() {
  const headingId = useId()
  const wedding = useWeddingDetails()
  const [openedAt] = useState(() => Date.now())
  // Older cached details could overwrite newer ones on save, so wait for a fresh load
  const isFresh = wedding.dataUpdatedAt >= openedAt

  let content
  if (wedding.data && isFresh) {
    content = <WeddingDetailsForm details={wedding.data} />
  } else if (wedding.isError) {
    // No form here (LP): saving it empty would clear what's saved
    content = (
      <ErrorState
        title="Couldn't load your wedding details"
        titleAs="h3"
        error={wedding.error}
        onRetry={wedding.refetch}
        isRetrying={wedding.isFetching}
      />
    )
  } else {
    content = <WeddingFormSkeleton />
  }

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-6 rounded-card border border-line-subtle bg-surface p-4 sm:p-6"
    >
      <div className="flex flex-col gap-1">
        <h2 id={headingId} className="text-h3 text-fg">
          Your wedding
        </h2>
        <p className="text-body text-fg-secondary">
          Your date and venue. Leave out anything you haven't decided yet.
        </p>
      </div>
      {content}
    </section>
  )
}
