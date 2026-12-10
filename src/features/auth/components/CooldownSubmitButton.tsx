import type { ReactNode } from 'react'
import Button from '../../../components/ui/Button'
import { useSecondsLeft } from '../hooks/useSecondsLeft'

type CooldownSubmitButtonProps = {
  // ms timestamp; 0 = no wait. Render with key={availableAt}
  availableAt: number
  isLoading: boolean
  children: ReactNode
}

// SMW-93. Gradient submit button that waits out a 429 ("Try again in 42s")
export default function CooldownSubmitButton({
  availableAt,
  isLoading,
  children,
}: CooldownSubmitButtonProps) {
  const secondsLeft = useSecondsLeft(availableAt)
  const waiting = secondsLeft > 0

  return (
    <Button
      type="submit"
      variant="gradient"
      fullWidth
      isLoading={isLoading}
      disabled={waiting}
    >
      {waiting ? `Try again in ${secondsLeft}s` : children}
    </Button>
  )
}
