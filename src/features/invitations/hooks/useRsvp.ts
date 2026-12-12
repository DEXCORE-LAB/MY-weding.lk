import { skipToken, useQuery } from '@tanstack/react-query'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { getRsvp } from '../api/rsvpApi'
import { rsvpKeys } from './rsvpKeys'

// A 4xx (e.g. 404 unknown link) won't change on retry; a 500 or network error might
function shouldRetry(failureCount: number, error: Error) {
  const status = getErrorStatus(error)
  if (status !== undefined && status >= 400 && status < 500) return false
  return failureCount < 1
}

// token is undefined when the URL has none: no request is made
export function useRsvp(token: string | undefined) {
  return useQuery({
    // '' is never a real token; skipToken means it's never fetched anyway
    queryKey: rsvpKeys.detail(token ?? ''),
    queryFn: token === undefined ? skipToken : ({ signal }) => getRsvp(token, signal),
    retry: shouldRetry,
  })
}
