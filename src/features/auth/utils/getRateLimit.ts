import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getRetryAfter } from '../../../utils/getRetryAfter'
import { AUTH_ERROR_CODES } from '../constants/authErrorCodes'

export type RateLimit = {
  // From Retry-After; null when it's missing (or 0): then nothing is blocked
  waitSeconds: number | null
  // The backend's text, shown only when there's no wait to count down
  message: string
}

// SMW-106. A 429 RATE_LIMIT_EXCEEDED from a public auth endpoint, else null.
// Picked by code only: a 429 without it (e.g. from a proxy) is a normal error
export function getRateLimit(error: unknown): RateLimit | null {
  if (getErrorCode(error) !== AUTH_ERROR_CODES.RATE_LIMIT_EXCEEDED) return null
  const seconds = getRetryAfter(error)
  return {
    waitSeconds: seconds !== undefined && seconds > 0 ? seconds : null,
    message: getErrorMessage(error, 'Too many attempts. Please try again later.'),
  }
}
