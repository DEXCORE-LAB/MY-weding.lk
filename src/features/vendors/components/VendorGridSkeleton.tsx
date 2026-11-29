import Loader from '../../../components/ui/Loader'
import Skeleton from '../../../components/ui/Skeleton'
import { vendorGridClasses } from './vendorGridClasses'

type VendorGridSkeletonProps = {
  count: number
}

// Same shape as a grid of VendorCards, for the first load
export default function VendorGridSkeleton({ count }: VendorGridSkeletonProps) {
  return (
    <div>
      <Loader label="Loading vendors" className="sr-only" />
      <ul className={vendorGridClasses} aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <li
            key={i}
            className="flex flex-col overflow-hidden rounded-card-sm border border-line-subtle bg-surface"
          >
            <Skeleton className="aspect-video w-full" />
            <div className="flex flex-col gap-2 p-3">
              <Skeleton className="h-4 w-3/4 rounded-pill" />
              <Skeleton className="h-3 w-1/2 rounded-pill" />
              <Skeleton className="h-3 w-full rounded-pill" />
              <Skeleton className="h-3 w-2/3 rounded-pill" />
              <Skeleton className="mt-1 h-4 w-1/3 rounded-pill" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
