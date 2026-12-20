import { useSecondsLeft } from '../hooks/useSecondsLeft'
import { formatCountdown } from '../utils/formatCountdown'
import { authLinkClasses } from './authLinkClasses'

type ResendCodeButtonProps = {
  // ms timestamp; a countdown instead of the button until then. Render with key={availableAt}
  availableAt: number
  isSending: boolean
  onResend: () => void
  // The countdown just ended (the parent announces it)
  onAvailable?: () => void
}

// SMW-93, inline since SMW-94: "Resend code", or "Resend available in 0:42" while the
// backend would answer 429
export default function ResendCodeButton({
  availableAt,
  isSending,
  onResend,
  onAvailable,
}: ResendCodeButtonProps) {
  const secondsLeft = useSecondsLeft(availableAt, onAvailable)

  return (
    // No aria-live on the countdown: a number read out every second is noise
    <p className="text-center text-body text-fg-secondary">
      Didn't receive the code?{' '}
      {secondsLeft > 0 ? (
        <>
          Resend available in{' '}
          <span className="font-semibold text-fg tabular-nums">
            {formatCountdown(secondsLeft)}
          </span>
        </>
      ) : (
        // aria-disabled, not disabled: a disabled button would drop the keyboard focus
        <button
          type="button"
          className={`${authLinkClasses} aria-disabled:cursor-wait`}
          aria-disabled={isSending || undefined}
          onClick={() => {
            if (!isSending) onResend()
          }}
        >
          {isSending ? 'Sending…' : 'Resend code'}
        </button>
      )}
    </p>
  )
}
