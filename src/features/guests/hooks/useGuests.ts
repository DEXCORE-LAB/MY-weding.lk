import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { getGuests } from '../api/guestsApi'
import type { GuestListParams } from '../types/guest'
import { guestKeys } from './guestKeys'

// One page of guests, in backend order (household name, then guest name)
export function useGuests(params: GuestListParams) {
  return useQuery({
    queryKey: guestKeys.guestList(params),
    queryFn: ({ signal }) => getGuests(params, signal),
    // The old rows stay while the next page or filter loads
    placeholderData: keepPreviousData,
    // 404 = the filtered household is gone; a second try won't help
    retry: (failureCount, error) => getErrorStatus(error) !== 404 && failureCount < 1,
  })
}
