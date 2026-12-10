import Button from '../../../components/ui/Button'
import { useSecondsLeft } from '../hooks/useSecondsLeft'

type ResendCodeButtonProps = {
  // ms timestamp; disabled with a countdown until then. Render with key={availableAt}
  availableAt: number
  isSending: boolean
  onResend: () => void
}

// SMW-93. "Resend code", or "Resend code in 42s" while the backend would answer 429
export default function ResendCodeButton({
  availableAt,
  isSending,
  onResend,
}: ResendCodeButtonProps) {
  const secondsLeft = useSecondsLeft(availableAt)
  const waiting = secondsLeft > 0

  return (
    <div className="flex flex-col items-center gap-2">
      <p className="text-center text-body text-fg-secondary">
        Didn't get it? Check your spam folder, or get a new code.
      </p>
      {/* No aria-live: a number read out every second is noise. The label is current
          whenever a screen reader reaches the button */}
      <Button
        variant="secondary"
        fullWidth
        isLoading={isSending}
        disabled={waiting}
        onClick={onResend}
      >
        {waiting ? `Resend code in ${secondsLeft}s` : 'Resend code'}
      </Button>
    </div>
  )
}
