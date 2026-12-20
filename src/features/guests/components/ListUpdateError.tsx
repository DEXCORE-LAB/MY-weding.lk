// Copied from tasks, move to components/ui later
import { useLayoutEffect, useRef, type RefObject } from 'react'
import { CircleAlert, LoaderCircle } from 'lucide-react'
import Button from '../../../components/ui/Button'

type ListUpdateErrorProps = {
  message: string
  // Goes up with every failed refresh
  failures: number
  isRetrying: boolean
  onRetry: () => unknown
  // Takes the focus if it's on "Try again" when the notice goes away
  nextFocusRef: RefObject<HTMLElement | null>
}

// A refresh failed, but the old list is still there
export default function ListUpdateError({
  message,
  failures,
  isRetrying,
  onRetry,
  nextFocusRef,
}: ListUpdateErrorProps) {
  const buttonRef = useRef<HTMLButtonElement>(null)

  useLayoutEffect(() => {
    const button = buttonRef.current
    const next = nextFocusRef.current
    return () => {
      // Somewhere else by now: leave it there
      if (document.activeElement === button) next?.focus({ preventScroll: true })
    }
  }, [nextFocusRef])

  return (
    <div className="flex flex-col items-start gap-3 rounded-card-sm bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
      {/* New key = read out again after another failed try */}
      <p key={failures} role="alert" className="flex items-center gap-2 text-body text-fg">
        <CircleAlert className="size-4.5 shrink-0 text-error" aria-hidden="true" />
        {message}
      </p>
      {/* Not isLoading: that disables the button, and it would lose the focus */}
      <Button
        ref={buttonRef}
        variant="outline"
        leftIcon={
          isRetrying && <LoaderCircle className="motion-safe:animate-spin" aria-hidden="true" />
        }
        aria-disabled={isRetrying || undefined}
        aria-busy={isRetrying || undefined}
        className="shrink-0 aria-disabled:cursor-wait aria-disabled:hover:bg-transparent"
        onClick={() => {
          if (!isRetrying) onRetry()
        }}
      >
        Try again
      </Button>
    </div>
  )
}
