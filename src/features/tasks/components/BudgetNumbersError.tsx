import { CircleAlert } from 'lucide-react'
import Button from '../../../components/ui/Button'
import { cn } from '../../../utils/cn'

type BudgetNumbersErrorProps = {
  onRetry: () => unknown
  isRetrying: boolean
  // Layout only
  className?: string
}

// Small notice for when only the budget numbers failed and the rest of the page still works
export default function BudgetNumbersError({
  onRetry,
  isRetrying,
  className,
}: BudgetNumbersErrorProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-start gap-3 rounded-card-sm bg-surface p-4 sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      <p role="alert" className="flex items-center gap-2 text-body text-fg">
        <CircleAlert className="size-4.5 shrink-0 text-error" aria-hidden="true" />
        Couldn't load your budget numbers.
      </p>
      <Button variant="outline" isLoading={isRetrying} onClick={() => onRetry()}>
        Try again
      </Button>
    </div>
  )
}
