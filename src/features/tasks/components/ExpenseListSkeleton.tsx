import Loader from '../../../components/ui/Loader'
import Skeleton from '../../../components/ui/Skeleton'
import { EXPENSE_TEXTS } from '../constants/expenseTexts'

const ROWS = 4

export default function ExpenseListSkeleton() {
  return (
    <div>
      <Loader label={EXPENSE_TEXTS.loading} className="sr-only" />
      <ul
        className="divide-y divide-line-default border-t border-line-default"
        aria-hidden="true"
      >
        {Array.from({ length: ROWS }, (_, i) => (
          <li key={i} className="flex items-center gap-3 py-4 last:pb-0">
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
