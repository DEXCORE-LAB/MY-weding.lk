import Loader from '../../../components/ui/Loader'
import Skeleton from '../../../components/ui/Skeleton'

const FIELDS = 5

export default function TaskDetailsSkeleton() {
  return (
    <div>
      <Loader label="Loading task" className="sr-only" />
      <div className="flex flex-col gap-6" aria-hidden="true">
        <div className="flex flex-col gap-3 rounded-card border border-line-subtle bg-surface p-4 sm:p-6">
          <Skeleton className="h-6 w-28 rounded-pill" />
          <Skeleton className="h-9 w-3/5 rounded-pill" />
          <Skeleton className="mt-2 h-9 w-full max-w-sm rounded-pill" />
        </div>
        <div className="grid gap-6 rounded-card border border-line-subtle bg-surface p-4 sm:grid-cols-2 sm:p-6">
          {Array.from({ length: FIELDS }, (_, i) => (
            <div key={i} className="flex flex-col gap-2">
              <Skeleton className="h-3 w-24 rounded-pill" />
              <Skeleton className="h-4 w-40 rounded-pill" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
