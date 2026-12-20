import FormAlert from '../../../components/form/FormAlert'
import { useSecondsLeft } from '../hooks/useSecondsLeft'
import { formatCountdown } from '../utils/formatCountdown'

type RateLimitCountdownProps = {
  // ms timestamp the wait ends. Render with key={until}
  until: number
  onDone: () => void
}

// SMW-106. "Too many attempts. Please try again in 1:30." Not a live region: the number
// changes every second, so RateLimitAlert announces it once instead
export default function RateLimitCountdown({ until, onDone }: RateLimitCountdownProps) {
  const secondsLeft = useSecondsLeft(until, onDone)

  return (
    <FormAlert variant="info" announce={false}>
      Too many attempts. Please try again in{' '}
      <span className="tabular-nums">{formatCountdown(secondsLeft)}</span>.
    </FormAlert>
  )
}
