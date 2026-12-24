import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { setRsvpDeadline } from '../api/householdsApi'
import { guestKeys } from './guestKeys'

// deadline null clears it
export function useSetRsvpDeadline(householdId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (deadline: string | null) => setRsvpDeadline(householdId, { deadline }),
    onSuccess: (link) => {
      queryClient.setQueryData(guestKeys.rsvpLink(householdId), link)
      // The RSVPs page shows the deadline
      void queryClient.invalidateQueries({ queryKey: guestKeys.replies() })
    },
    onError: (error) => {
      // No link any more, or the household is gone
      if (getErrorStatus(error) === 404) {
        void queryClient.invalidateQueries({ queryKey: guestKeys.all })
      }
    },
  })
}
