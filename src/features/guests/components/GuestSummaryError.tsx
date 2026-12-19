import { CircleAlert } from 'lucide-react'
import Button from '../../../components/ui/Button'
import { cn } from '../../../utils/cn'

type GuestSummaryErrorProps = {
  onRetry: () => unknown
  isRetrying: boolean
  // Layout only
  className?: string
}

// Only the numbers failed; the households and guests still work
export default function GuestSummaryError({ onRetry, isRetrying, className }: GuestSummaryErrorProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-start gap-3 rounded-card-sm bg-surface p-4 sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      <p role="alert" className="flex items-center gap-2 text-body text-fg">
        <CircleAlert className="size-4.5 shrink-0 text-error" aria-hidden="true" />
        Couldn't load your guest numbers.
      </p>
      <Button variant="outline" isLoading={isRetrying} onClick={() => onRetry()}>
        Try again
      </Button>
    </div>
  )
}
