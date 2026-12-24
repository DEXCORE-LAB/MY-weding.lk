import Loader from '../../../components/ui/Loader'
import Skeleton from '../../../components/ui/Skeleton'

const ROWS = 5

export default function TaskListSkeleton() {
  return (
    <div>
      <Loader label="Loading tasks" className="sr-only" />
      <ul
        className="divide-y divide-line-default border-t border-line-default"
        aria-hidden="true"
      >
        {Array.from({ length: ROWS }, (_, i) => (
          <li key={i} className="flex items-center gap-3 py-4 last:pb-0">
            <Skeleton className="size-9 shrink-0 rounded-pill" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-3/5 rounded-pill" />
              <Skeleton className="h-3 w-2/5 rounded-pill" />
            </div>
            <Skeleton className="hidden h-6 w-24 rounded-pill lg:block" />
            <Skeleton className="size-9 shrink-0 rounded-pill" />
          </li>
        ))}
      </ul>
    </div>
  )
}
