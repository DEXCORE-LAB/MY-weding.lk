import Loader from '../../../components/ui/Loader'
import Skeleton from '../../../components/ui/Skeleton'
import { EXPENSE_TEXTS } from '../constants/expenseTexts'

const ROWS = 4

export default function ExpenseListSkeleton() {
  return (
    <div>
      <Loader label={EXPENSE_TEXTS.loading} className="sr-only" />
      <ul className="flex flex-col gap-3" aria-hidden="true">
        {Array.from({ length: ROWS }, (_, i) => (
          <li
            key={i}
            className="flex items-center gap-3 rounded-card-sm border border-line-subtle bg-surface p-4"
          >
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-3/5 rounded-pill" />
              <Skeleton className="h-3 w-2/5 rounded-pill" />
            </div>
            <Skeleton className="h-4 w-24 rounded-pill" />
          </li>
        ))}
      </ul>
    </div>
  )
}
