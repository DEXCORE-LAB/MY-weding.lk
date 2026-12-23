import Loader from '../../../components/ui/Loader'
import Skeleton from '../../../components/ui/Skeleton'

const ROWS = 4

export default function TicketListSkeleton() {
  return (
    <div>
      <Loader label="Loading tickets" className="sr-only" />
      <ul className="flex flex-col gap-3" aria-hidden="true">
        {Array.from({ length: ROWS }, (_, i) => (
          <li
            key={i}
            className="flex items-center gap-4 rounded-card-sm border border-line-subtle bg-surface p-4"
          >
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-1/2 rounded-pill" />
              <Skeleton className="h-3 w-1/3 rounded-pill" />
            </div>
            <Skeleton className="size-9 rounded-pill" />
          </li>
        ))}
      </ul>
    </div>
  )
}
