import { CircleCheck, Clock, Files, MessageSquareReply } from 'lucide-react'
import Skeleton from '../../../components/ui/Skeleton'
import { cn } from '../../../utils/cn'
import type { AdminTicketCounts } from '../hooks/useAdminTicketCounts'

// Same icons and colours as TicketStatusBadge
const CARDS = [
  { key: 'OPEN', label: 'Open tickets', icon: Clock, classes: 'bg-warning-bg text-warning' },
  { key: 'ANSWERED', label: 'Answered', icon: MessageSquareReply, classes: 'bg-soft text-fg-brand' },
  { key: 'CLOSED', label: 'Closed', icon: CircleCheck, classes: 'bg-success-bg text-success' },
  { key: 'ALL', label: 'All tickets', icon: Files, classes: 'bg-subtle text-fg-secondary' },
] as const

type AdminTicketStatsProps = {
  counts: AdminTicketCounts
  isError: boolean
  className?: string
}

// Figma's stat cards, with the numbers the API really has
export default function AdminTicketStats({ counts, isError, className }: AdminTicketStatsProps) {
  return (
    <div className={cn('grid-cols-2 gap-4 lg:grid-cols-4', className)}>
      {CARDS.map(({ key, label, icon: Icon, classes }) => {
        const count = counts[key]
        return (
          <div
            key={key}
            className="flex items-center gap-3 rounded-card-sm border border-line-subtle bg-surface p-4"
          >
            <span
              className={cn(
                'flex size-10 shrink-0 items-center justify-center rounded-pill',
                classes,
              )}
            >
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <dl className="min-w-0">
              <dt className="text-small text-fg-secondary">{label}</dt>
              <dd className="text-h4 text-fg">
                {count !== undefined ? (
                  count.toLocaleString('en-LK')
                ) : isError ? (
                  <span className="text-small text-fg-secondary">Couldn&apos;t load</span>
                ) : (
                  <>
                    <span className="sr-only">Loading</span>
                    <Skeleton className="h-5 w-8 rounded-pill" />
                  </>
                )}
              </dd>
            </dl>
          </div>
        )
      })}
    </div>
  )
}
