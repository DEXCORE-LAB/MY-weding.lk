import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { CircleAlert } from 'lucide-react'
import Button from '../../../components/ui/Button'
import StatCard from '../../../components/ui/StatCard'

type OverviewCardProps = {
  label: string
  to: string
  // undefined = still loading
  value?: ReactNode
  note?: ReactNode
  // Nothing loaded at all; old numbers stay when only a refresh fails
  failed: boolean
  onRetry: () => unknown
}

// The whole card is the link. A failed one isn't: it has a button instead
export default function OverviewCard({ label, to, value, note, failed, onRetry }: OverviewCardProps) {
  if (failed) {
    return (
      <StatCard
        label={label}
        value="—"
        note={
          <span className="flex flex-wrap items-center justify-between gap-2">
            <span role="alert" className="flex items-center gap-1.5">
              <CircleAlert className="size-4 shrink-0 text-error" aria-hidden="true" />
              Couldn't load this.
            </span>
            <Button variant="outline" onClick={() => onRetry()}>
              Try again
              <span className="sr-only"> ({label})</span>
            </Button>
          </span>
        }
      />
    )
  }

  return (
    <Link
      to={to}
      className="rounded-card-sm border border-line-subtle bg-surface transition hover:border-line-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary"
    >
      <StatCard label={label} value={value} note={note} />
    </Link>
  )
}
