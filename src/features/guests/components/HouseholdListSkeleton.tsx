import Loader from '../../../components/ui/Loader'
import Skeleton from '../../../components/ui/Skeleton'
import { HOUSEHOLD_TEXTS } from '../constants/householdTexts'

const CARDS = 3

export default function HouseholdListSkeleton() {
  return (
    <div>
      <Loader label={HOUSEHOLD_TEXTS.loading} className="sr-only" />
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
        {Array.from({ length: CARDS }, (_, i) => (
          <li
            key={i}
            className="flex flex-col gap-2 rounded-card-sm border border-line-subtle bg-surface p-4"
          >
            <Skeleton className="h-4 w-3/5 rounded-pill" />
            <Skeleton className="h-3 w-2/5 rounded-pill" />
            <Skeleton className="mt-2 h-3 w-4/5 rounded-pill" />
          </li>
        ))}
      </ul>
    </div>
  )
}
