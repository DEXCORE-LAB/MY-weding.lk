import Loader from '../../../components/ui/Loader'
import Skeleton from '../../../components/ui/Skeleton'

export default function TicketSkeleton() {
  return (
    <div>
      <Loader label="Loading ticket" className="sr-only" />
      <div className="flex flex-col gap-6" aria-hidden="true">
        <div className="flex flex-col gap-3">
          <Skeleton className="h-6 w-1/2 rounded-pill" />
          <Skeleton className="h-4 w-1/3 rounded-pill" />
        </div>
        <div className="flex flex-col gap-4 rounded-card border border-line-subtle bg-surface p-4 sm:p-6">
          <Skeleton className="h-16 w-2/3 self-end rounded-card-sm" />
          <Skeleton className="h-16 w-2/3 rounded-card-sm" />
        </div>
      </div>
    </div>
  )
}
