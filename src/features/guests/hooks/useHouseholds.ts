import { useQuery } from '@tanstack/react-query'
import { getHouseholds } from '../api/householdsApi'
import { guestKeys } from './guestKeys'

// The full list once (not paged); also fills the household dropdowns
export function useHouseholds() {
  return useQuery({
    queryKey: guestKeys.householdList(),
    queryFn: ({ signal }) => getHouseholds(signal),
  })
}
