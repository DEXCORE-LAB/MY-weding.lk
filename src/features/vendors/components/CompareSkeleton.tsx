import Loader from '../../../components/ui/Loader'
import Skeleton from '../../../components/ui/Skeleton'

// Rough table shape for the first load
export default function CompareSkeleton() {
  return (
    <div className="flex flex-col gap-3 rounded-card-sm border border-line-subtle bg-surface p-4 sm:p-5">
      <Loader label="Loading the comparison" className="sr-only" />
      <Skeleton className="h-5 w-1/2 rounded-pill" />
      {Array.from({ length: 6 }, (_, i) => (
        <Skeleton key={i} className="h-4 w-full rounded-pill" />
      ))}
    </div>
  )
}
