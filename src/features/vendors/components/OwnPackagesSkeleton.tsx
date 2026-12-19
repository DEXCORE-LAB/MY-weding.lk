import Loader from '../../../components/ui/Loader'
import Skeleton from '../../../components/ui/Skeleton'
import { PUBLIC_PACKAGE_LIMIT } from '../constants/packageLimits'
import { packageGridClasses } from './packageGridClasses'

// Same shape as the package cards, for the first load
export default function OwnPackagesSkeleton({ label = 'Loading your packages' }: { label?: string }) {
  return (
    <div>
      <Loader label={label} className="sr-only" />
      <ul className={packageGridClasses} aria-hidden="true">
        {Array.from({ length: PUBLIC_PACKAGE_LIMIT }, (_, i) => (
          <li
            key={i}
            className="flex flex-col gap-3 rounded-card-sm border border-line-subtle bg-surface p-4 sm:p-5"
          >
            <Skeleton className="h-5 w-24 rounded-pill" />
            <Skeleton className="h-4 w-2/3 rounded-pill" />
            <Skeleton className="h-5 w-1/2 rounded-pill" />
            <Skeleton className="h-3 w-3/4 rounded-pill" />
            <Skeleton className="mt-2 h-3 w-full rounded-pill" />
            <Skeleton className="h-3 w-full rounded-pill" />
          </li>
        ))}
      </ul>
    </div>
  )
}
