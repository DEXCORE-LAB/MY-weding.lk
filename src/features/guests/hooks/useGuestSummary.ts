import { useQuery } from '@tanstack/react-query'
import { getGuestSummary } from '../api/guestsApi'
import { guestKeys } from './guestKeys'

// Totals for the stat cards; they ignore the list's filters
export function useGuestSummary() {
  return useQuery({
    queryKey: guestKeys.summary(),
    queryFn: ({ signal }) => getGuestSummary(signal),
  })
}
