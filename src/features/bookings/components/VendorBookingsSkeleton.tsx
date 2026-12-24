import Loader from '../../../components/ui/Loader'
import Skeleton from '../../../components/ui/Skeleton'

// Same shape as the booking cards, for the first load
export default function VendorBookingsSkeleton() {
  return (
    <div>
      <Loader label="Loading bookings" className="sr-only" />
      <ul className="grid gap-4 lg:grid-cols-2" aria-hidden="true">
        {Array.from({ length: 3 }, (_, i) => (
          <li
            key={i}
            className="flex flex-col gap-3 rounded-card-sm border border-line-subtle bg-surface p-4 sm:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <Skeleton className="h-5 w-1/2 rounded-pill" />
              <Skeleton className="h-5 w-20 rounded-pill" />
            </div>
            <Skeleton className="h-4 w-2/5 rounded-pill" />
            <Skeleton className="h-4 w-3/5 rounded-pill" />
            <Skeleton className="h-3 w-full rounded-pill" />
            <Skeleton className="h-3 w-3/4 rounded-pill" />
            <div className="flex gap-2 border-t border-line-subtle pt-4">
              <Skeleton className="h-9 w-24 rounded-pill" />
              <Skeleton className="h-9 w-24 rounded-pill" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
