import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { deleteGuest } from '../api/guestsApi'
import { guestKeys } from './guestKeys'

export function useDeleteGuest() {
  const queryClient = useQueryClient()

  // Everything: the household's guest count and the summary change too
  const refresh = () => queryClient.invalidateQueries({ queryKey: guestKeys.all })

  return useMutation({
    mutationFn: deleteGuest,
    // Awaited, so the row is gone when the modal closes
    onSuccess: refresh,
    onError: (error) => {
      // Already deleted somewhere else
      if (getErrorStatus(error) === 404) void refresh()
    },
  })
}
