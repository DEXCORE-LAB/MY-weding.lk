import { useQuery } from '@tanstack/react-query'
import { guestKeys } from '../../guests/hooks/guestKeys'
import { getCoupleRsvps } from '../api/coupleRsvpsApi'

const REFRESH_MS = 60 * 1000

// The key is part of guestKeys, so guest, household, link and deadline changes refresh it.
// Guests reply on their own devices, so it also refreshes on every visit, when the couple
// comes back to the tab, and every minute while the page is open
export function useCoupleRsvps() {
  return useQuery({
    queryKey: guestKeys.replies(),
    queryFn: ({ signal }) => getCoupleRsvps(signal),
    staleTime: 0,
    refetchOnWindowFocus: true,
    // Not after an error: that notice has its own "Try again"
    refetchInterval: (query) => (query.state.status === 'error' ? false : REFRESH_MS),
  })
}
