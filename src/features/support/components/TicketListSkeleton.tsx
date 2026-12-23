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
            className="flex flex-col gap-3 rounded-card-sm border border-line-subtle p-4"
          >
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-4 w-1/2 rounded-pill" />
              <Skeleton className="h-5 w-16 rounded-pill" />
            </div>
            <Skeleton className="h-4 w-2/3 rounded-pill" />
          </li>
        ))}
      </ul>
    </div>
  )
}
