import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { createExpense } from '../api/budgetApi'
import type { ExpenseFormValues } from '../schemas/expenseSchema'
import { planningKeys } from './planningKeys'

type SaveExpense = {
  values: ExpenseFormValues
}

// The save already worked, so a slow refresh can't keep the modal open
const MAX_REFRESH_WAIT = 5000

export function useSaveExpense() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ values }: SaveExpense) => createExpense(values),
    // Never fails: invalidateQueries swallows refresh errors. An error here would look like a
    // failed save, and the couple would add the expense twice
    onSuccess: () =>
      Promise.race([
        Promise.all([
          queryClient.invalidateQueries({ queryKey: planningKeys.expenses() }),
          queryClient.invalidateQueries({ queryKey: planningKeys.summary() }),
        ]),
        new Promise((resolve) => setTimeout(resolve, MAX_REFRESH_WAIT)),
      ]),
    onError: (error) => {
      // The category was deleted somewhere else, so the dropdown is out of date
      if (getErrorStatus(error) !== 404) return
      void queryClient.invalidateQueries({ queryKey: planningKeys.summary() })
      void queryClient.invalidateQueries({ queryKey: planningKeys.categories() })
    },
  })
}
