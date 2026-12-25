import Loader from '../../../components/ui/Loader'
import Skeleton from '../../../components/ui/Skeleton'

// Same shape as the booking cards, for the first load
export default function PaymentBookingsSkeleton() {
  return (
    <div>
      <Loader label="Loading your bookings" className="sr-only" />
      <ul className="grid gap-4 xl:grid-cols-2" aria-hidden="true">
        {Array.from({ length: 2 }, (_, i) => (
          <li
            key={i}
            className="flex flex-col gap-4 rounded-card border border-line-subtle bg-surface p-4 sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <Skeleton className="h-6 w-1/2 rounded-pill" />
              <Skeleton className="h-6 w-24 rounded-pill" />
            </div>
            <Skeleton className="h-4 w-2/5 rounded-pill" />
            <div className="flex flex-col gap-3 border-t border-line-subtle pt-4">
              <Skeleton className="h-4 w-full rounded-pill" />
              <Skeleton className="h-4 w-full rounded-pill" />
              <Skeleton className="h-4 w-full rounded-pill" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
