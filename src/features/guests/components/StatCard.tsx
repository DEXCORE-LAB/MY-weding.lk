// Copied from tasks, move to components/ui later
import type { ReactNode } from 'react'
import Skeleton from '../../../components/ui/Skeleton'
import { cn } from '../../../utils/cn'

type StatCardProps = {
  label: string
  // undefined = still loading
  value?: ReactNode
  // Small line under the value, e.g. a warning
  note?: ReactNode
  className?: string
}

// Each card is its own small <dl>: label + value
export default function StatCard({ label, value, note, className }: StatCardProps) {
  return (
    <dl className={cn('flex flex-col gap-1 rounded-card-sm bg-surface p-4', className)}>
      <dt className="text-small text-fg-secondary">{label}</dt>
      <dd className="text-h4 break-words text-fg">
        {value ?? <Skeleton className="h-5 w-24 rounded-pill" />}
      </dd>
      {note && <dd className="text-small text-fg">{note}</dd>}
    </dl>
  )
}
