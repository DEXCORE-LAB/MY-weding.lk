import Loader from '../../../components/ui/Loader'
import Skeleton from '../../../components/ui/Skeleton'

// Shape of an open ticket; the card around it comes from the page
export default function TicketSkeleton() {
  return (
    <div>
      <Loader label="Loading ticket" className="sr-only" />
      <div className="flex flex-col gap-6" aria-hidden="true">
        <div className="flex flex-col gap-3">
          <Skeleton className="h-5 w-1/3 rounded-pill" />
          <Skeleton className="h-6 w-1/2 rounded-pill" />
        </div>
        <Skeleton className="h-16 w-2/3 self-end rounded-card-sm" />
        <Skeleton className="h-16 w-2/3 rounded-card-sm" />
      </div>
    </div>
  )
}
