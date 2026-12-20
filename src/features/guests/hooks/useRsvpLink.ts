import { useQuery } from '@tanstack/react-query'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { getRsvpLink } from '../api/householdsApi'
import { guestKeys } from './guestKeys'

// data null = no link yet. Only loaded while the household's link modal is open
export function useRsvpLink(householdId: number) {
  return useQuery({
    queryKey: guestKeys.rsvpLink(householdId),
    queryFn: ({ signal }) => getRsvpLink(householdId, signal),
    // A 4xx won't change on retry; a 500 or network error might
    retry: (failureCount, error) => {
      const status = getErrorStatus(error)
      return (status === undefined || status >= 500) && failureCount < 1
    },
  })
}
