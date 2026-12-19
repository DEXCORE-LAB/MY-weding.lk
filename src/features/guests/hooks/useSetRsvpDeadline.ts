import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { setRsvpDeadline } from '../api/householdsApi'
import { guestKeys } from './guestKeys'

// deadline null clears it. Check when backend step 4 is done
export function useSetRsvpDeadline(householdId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (deadline: string | null) => setRsvpDeadline(householdId, { deadline }),
    onSuccess: (link) => {
      queryClient.setQueryData(guestKeys.rsvpLink(householdId), link)
    },
    onError: (error) => {
      // No link any more, or the household is gone
      if (getErrorStatus(error) === 404) {
        void queryClient.invalidateQueries({ queryKey: guestKeys.all })
      }
    },
  })
}
