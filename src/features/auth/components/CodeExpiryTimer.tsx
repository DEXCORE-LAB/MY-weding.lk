import { CircleAlert } from 'lucide-react'
import { useSecondsLeft } from '../hooks/useSecondsLeft'
import { formatCountdown } from '../utils/formatCountdown'

type CodeExpiryTimerProps = {
  // ms timestamp. Render with key={expiresAt}
  expiresAt: number
  // The countdown just ended (the parent announces it)
  onExpired?: () => void
}

// SMW-94. "Code expires in 04:32" under the code boxes. Not live: only the end is announced
export default function CodeExpiryTimer({ expiresAt, onExpired }: CodeExpiryTimerProps) {
  const secondsLeft = useSecondsLeft(expiresAt, onExpired)

  if (secondsLeft === 0) {
    return (
      <p className="flex items-center gap-1.5 text-body text-error">
        <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
        Code expired. Get a new code below.
      </p>
    )
  }

  return (
    <p className="text-body text-fg-secondary">
      Code expires in{' '}
      <span className="font-semibold text-fg tabular-nums">
        {formatCountdown(secondsLeft, true)}
      </span>
    </p>
  )
}
