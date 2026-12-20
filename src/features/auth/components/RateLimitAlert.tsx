import FormAlert from '../../../components/form/FormAlert'
import type { RateLimitControl } from '../hooks/useRateLimit'
import RateLimitCountdown from './RateLimitCountdown'

type RateLimitAlertProps = {
  rateLimit: RateLimitControl
}

// SMW-106. Keep it mounted (just above the submit button): the status region must exist
// before its text changes, so screen readers say each message once
export default function RateLimitAlert({ rateLimit }: RateLimitAlertProps) {
  const { limit, announcement, finish } = rateLimit

  return (
    <>
      {limit &&
        (limit.until === null ? (
          <FormAlert variant="info" announce={false}>
            {limit.message}
          </FormAlert>
        ) : (
          <RateLimitCountdown key={limit.until} until={limit.until} onDone={finish} />
        ))}
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </>
  )
}
