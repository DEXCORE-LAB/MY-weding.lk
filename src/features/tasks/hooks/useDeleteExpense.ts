import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { deleteExpense } from '../api/budgetApi'
import { planningKeys } from './planningKeys'

export function useDeleteExpense() {
  const queryClient = useQueryClient()

  // The summary too: spent and remaining change
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: planningKeys.expenses() }),
      queryClient.invalidateQueries({ queryKey: planningKeys.summary() }),
    ])

  return useMutation({
    mutationFn: deleteExpense,
    // Awaited, so the row is gone when the modal closes
    onSuccess: refresh,
    onError: (error) => {
      // Already deleted somewhere else, so the page is out of date
      if (getErrorStatus(error) === 404) void refresh()
    },
  })
}
