import Loader from '../../../components/ui/Loader'
import Skeleton from '../../../components/ui/Skeleton'

const cardClasses = 'rounded-card-sm border border-line-subtle bg-surface p-4 sm:p-5'

// Same shape as the vendor profile, for the first load
export default function VendorProfileSkeleton() {
  return (
    <div>
      <Loader label="Loading vendor" className="sr-only" />
      <div aria-hidden="true" className="flex flex-col gap-8">
        <div className="flex flex-col gap-3">
          <Skeleton className="h-8 w-2/3 rounded-pill sm:w-1/2" />
          <Skeleton className="h-4 w-48 rounded-pill" />
          <Skeleton className="h-5 w-36 rounded-pill" />
        </div>

        <div className="grid gap-8 lg:@4xl:grid-cols-3 lg:@4xl:items-start">
          <div className="flex flex-col gap-8 lg:@4xl:col-span-2">
            <div className="flex flex-col gap-3">
              <Skeleton className="h-6 w-24 rounded-pill" />
              <div className={`${cardClasses} flex flex-col gap-2`}>
                <Skeleton className="h-3 w-full rounded-pill" />
                <Skeleton className="h-3 w-full rounded-pill" />
                <Skeleton className="h-3 w-2/3 rounded-pill" />
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <Skeleton className="h-6 w-28 rounded-pill" />
              <div className="grid gap-4 sm:grid-cols-2">
                {[0, 1].map((i) => (
                  <div key={i} className={`${cardClasses} flex flex-col gap-3`}>
                    <Skeleton className="h-4 w-1/2 rounded-pill" />
                    <Skeleton className="h-6 w-2/3 rounded-pill" />
                    <Skeleton className="h-3 w-3/4 rounded-pill" />
                    <Skeleton className="mt-2 h-3 w-full rounded-pill" />
                    <Skeleton className="h-3 w-full rounded-pill" />
                    <Skeleton className="h-3 w-full rounded-pill" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            {[0, 1].map((i) => (
              <div key={i} className={`${cardClasses} flex flex-col gap-3`}>
                <Skeleton className="h-5 w-24 rounded-pill" />
                <Skeleton className="h-3 w-3/4 rounded-pill" />
                <Skeleton className="h-3 w-1/2 rounded-pill" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
