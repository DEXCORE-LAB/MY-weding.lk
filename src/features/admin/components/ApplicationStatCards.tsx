import { CircleCheck, CircleX, Clock, Files } from 'lucide-react'
import Skeleton from '../../../components/ui/Skeleton'
import type { useApplicationCounts } from '../hooks/useApplicationCounts'
import { cn } from '../../../utils/cn'

const CARDS = [
  { key: 'ALL', label: 'All applications', icon: Files, classes: 'bg-subtle text-fg-secondary' },
  { key: 'PENDING', label: 'Pending', icon: Clock, classes: 'bg-warning-bg text-warning' },
  { key: 'APPROVED', label: 'Approved', icon: CircleCheck, classes: 'bg-success-bg text-success' },
  { key: 'REJECTED', label: 'Rejected', icon: CircleX, classes: 'bg-error-bg text-error' },
] as const

// Application totals: a vendor who applied twice counts twice
export default function ApplicationStatCards({
  counts,
  isError,
}: ReturnType<typeof useApplicationCounts>) {
  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      {CARDS.map(({ key, label, icon: Icon, classes }) => {
        const count = counts[key]
        return (
          <dl
            key={key}
            className="flex flex-col gap-3 rounded-card-sm border border-line-subtle bg-surface p-4 sm:p-5"
          >
            <dt className="flex items-center gap-3 text-body text-fg-secondary">
              <span
                className={cn(
                  'flex size-10 shrink-0 items-center justify-center rounded-pill',
                  classes,
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
              </span>
              {label}
            </dt>
            <dd className="text-h1 text-fg">
              {count !== undefined ? (
                count.toLocaleString('en-LK')
              ) : isError ? (
                <span className="text-body text-fg-secondary">Couldn&apos;t load</span>
              ) : (
                <>
                  <span className="sr-only">Loading</span>
                  <Skeleton className="h-9 w-12 rounded-input" />
                </>
              )}
            </dd>
          </dl>
        )
      })}
    </div>
  )
}
