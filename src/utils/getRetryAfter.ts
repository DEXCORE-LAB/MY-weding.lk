import axios from 'axios'

// Seconds from the Retry-After header of a 429, or undefined if it's missing or not a number
export function getRetryAfter(error: unknown) {
  if (!axios.isAxiosError(error)) return undefined
  const header: unknown = error.response?.headers['retry-after']
  const seconds = Number(header)
  // Our backend only sends whole seconds, never the HTTP-date form
  return typeof header === 'string' && Number.isInteger(seconds) && seconds >= 0
    ? seconds
    : undefined
}
