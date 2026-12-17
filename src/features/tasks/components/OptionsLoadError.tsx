import { CircleAlert } from 'lucide-react'
import Button from '../../../components/ui/Button'

type OptionsLoadErrorProps = {
  message: string
  onRetry: () => void
  isRetrying: boolean
}

// A select's options failed to load; the rest of the form still works
export default function OptionsLoadError({ message, onRetry, isRetrying }: OptionsLoadErrorProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-card-sm bg-error-bg px-3 py-2">
      <p role="alert" className="flex items-center gap-2 text-small text-fg">
        <CircleAlert className="size-4 shrink-0 text-error" aria-hidden="true" />
        {message}
      </p>
      <Button variant="outline" isLoading={isRetrying} onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}
