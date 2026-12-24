import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { createRsvpLink } from '../api/householdsApi'
import { guestKeys } from './guestKeys'

// Creates the first link, or a new one that replaces the old link
export function useCreateRsvpLink(householdId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => createRsvpLink(householdId),
    // The response is the new link, so no refetch for the window itself
    onSuccess: (link) => {
      queryClient.setQueryData(guestKeys.rsvpLink(householdId), link)
      // The RSVPs page shows if there's a link
      void queryClient.invalidateQueries({ queryKey: guestKeys.replies() })
    },
    onError: (error) => {
      // The household was deleted somewhere else
      if (getErrorStatus(error) === 404) {
        void queryClient.invalidateQueries({ queryKey: guestKeys.all })
      }
    },
  })
}
