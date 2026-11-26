import { CircleAlert, RotateCcw } from 'lucide-react'
import Button from './Button'
import { getErrorMessage } from '../../utils/getErrorMessage'
import { cn } from '../../utils/cn'

type ErrorStateProps = {
  title?: string
  error?: unknown
  message?: string
  onRetry?: () => unknown
  isRetrying?: boolean
  titleAs?: 'h2' | 'h3'
  className?: string
}

// className is for layout only
export default function ErrorState({
  title = 'Something went wrong',
  error,
  message,
  onRetry,
  isRetrying = false,
  titleAs: Title = 'h2',
  className,
}: ErrorStateProps) {
  const text = message ?? getErrorMessage(error)

  return (
    <div className={cn('flex flex-col items-center gap-4 px-4 py-12 text-center', className)}>
      <span className="flex size-14 items-center justify-center rounded-pill bg-error-bg text-error">
        <CircleAlert className="size-7" aria-hidden="true" />
      </span>
      {/* Only the text is announced, not the button */}
      <div role="alert" className="flex max-w-sm flex-col gap-1">
        <Title className="text-h4 text-fg">{title}</Title>
        <p className="text-body text-fg-secondary">{text}</p>
      </div>
      {onRetry && (
        // Called without the click event (refetch would read it as options)
        <Button
          variant="outline"
          className="mt-2"
          isLoading={isRetrying}
          leftIcon={<RotateCcw />}
          onClick={() => onRetry()}
        >
          Try again
        </Button>
      )}
    </div>
  )
}
