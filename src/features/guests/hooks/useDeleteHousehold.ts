import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { deleteHousehold } from '../api/householdsApi'
import { guestKeys } from './guestKeys'

export function useDeleteHousehold() {
  const queryClient = useQueryClient()

  // Its guests go too, so the guest list and summary change as well
  const refresh = () => queryClient.invalidateQueries({ queryKey: guestKeys.all })

  return useMutation({
    mutationFn: deleteHousehold,
    onSuccess: (_data, id) => {
      // The link is gone with it
      queryClient.removeQueries({ queryKey: guestKeys.rsvpLink(id) })
      // Returned, so the card is gone when the modal closes
      return refresh()
    },
    onError: (error) => {
      // Already deleted somewhere else
      if (getErrorStatus(error) === 404) void refresh()
    },
  })
}
