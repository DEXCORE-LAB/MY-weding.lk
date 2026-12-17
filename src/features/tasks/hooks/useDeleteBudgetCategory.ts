import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { deleteBudgetCategory } from '../api/budgetApi'
import { TASK_ERROR_CODES } from '../constants/taskErrorCodes'
import { planningKeys } from './planningKeys'

export function useDeleteBudgetCategory() {
  const queryClient = useQueryClient()

  // Tasks too: the ones in a deleted category become uncategorised
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: planningKeys.categories() }),
      queryClient.invalidateQueries({ queryKey: planningKeys.summary() }),
      queryClient.invalidateQueries({ queryKey: planningKeys.tasks() }),
    ])

  return useMutation({
    mutationFn: deleteBudgetCategory,
    // Awaited, so the row is gone when the modal closes
    onSuccess: refresh,
    onError: (error) => {
      // The page was out of date: already deleted, or it has expenses now
      const outdated =
        getErrorStatus(error) === 404 ||
        getErrorCode(error) === TASK_ERROR_CODES.CATEGORY_HAS_EXPENSES
      if (outdated) void refresh()
    },
  })
}
