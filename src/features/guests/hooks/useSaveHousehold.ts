import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { createHousehold, updateHousehold } from '../api/householdsApi'
import type { HouseholdRequest } from '../types/guest'
import { guestKeys } from './guestKeys'

type SaveHousehold = {
  // null = add a new one
  id: number | null
  body: HouseholdRequest
}

export function useSaveHousehold() {
  const queryClient = useQueryClient()

  // Everything: guest rows show the household name, the summary counts households
  const refresh = () => queryClient.invalidateQueries({ queryKey: guestKeys.all })

  return useMutation({
    mutationFn: ({ id, body }: SaveHousehold) =>
      id === null ? createHousehold(body) : updateHousehold(id, body),
    // Awaited, so the list is up to date when the modal closes
    onSuccess: refresh,
    onError: (error) => {
      // Deleted somewhere else, so the page is out of date
      if (getErrorStatus(error) === 404) void refresh()
    },
  })
}
