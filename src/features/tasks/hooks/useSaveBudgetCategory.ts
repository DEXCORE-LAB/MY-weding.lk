import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { createBudgetCategory, updateBudgetCategory } from '../api/budgetApi'
import type { BudgetCategoryFormValues } from '../schemas/budgetCategorySchema'
import { planningKeys } from './planningKeys'

type SaveBudgetCategory = {
  // null = add a new one
  id: number | null
  values: BudgetCategoryFormValues
}

// displayOrder is never sent: new ones go last, edited ones keep their place
export function useSaveBudgetCategory() {
  const queryClient = useQueryClient()

  // The task forms use the category list, the budget page uses the summary
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: planningKeys.categories() }),
      queryClient.invalidateQueries({ queryKey: planningKeys.summary() }),
    ])

  return useMutation({
    mutationFn: ({ id, values }: SaveBudgetCategory) =>
      id === null ? createBudgetCategory(values) : updateBudgetCategory(id, values),
    // Awaited, so the page has the new numbers when the modal closes
    onSuccess: refresh,
    onError: (error, { id }) => {
      // Deleted somewhere else. Not awaited, so the modal closes right away
      if (id !== null && getErrorStatus(error) === 404) void refresh()
    },
  })
}
