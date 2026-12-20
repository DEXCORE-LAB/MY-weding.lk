import type { ReactNode } from 'react'
import Button from '../../../components/ui/Button'
import { useSecondsLeft } from '../hooks/useSecondsLeft'

type CooldownSubmitButtonProps = {
  // ms timestamp; 0 = no wait. Render with key={availableAt}
  availableAt: number
  isLoading: boolean
  // Disabled for another reason (a rate limit, SMW-106); the label stays normal
  blocked?: boolean
  children: ReactNode
}

// SMW-93. Gradient submit button that waits out a 429 ("Try again in 42s")
export default function CooldownSubmitButton({
  availableAt,
  isLoading,
  blocked = false,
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
      disabled={waiting || blocked}
    >
      {waiting ? `Try again in ${secondsLeft}s` : children}
    </Button>
  )
}
