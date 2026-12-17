import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { createExpense, getExpense, updateExpense } from '../api/budgetApi'
import type { ExpenseFormValues } from '../schemas/expenseSchema'
import { planningKeys } from './planningKeys'

type SaveExpense = {
  // null = add a new one
  id: number | null
  values: ExpenseFormValues
}

// Both mean: deleted somewhere else
export class ExpenseGoneError extends Error {}
export class ExpenseCategoryGoneError extends Error {}

// The save already worked, so a slow refresh can't keep the modal open
const MAX_REFRESH_WAIT = 5000

async function checkExpenseExists(id: number) {
  try {
    await getExpense(id)
  } catch (error) {
    throw getErrorStatus(error) === 404 ? new ExpenseGoneError() : error
  }
}

async function saveExpense({ id, values }: SaveExpense) {
  try {
    return await (id === null ? createExpense(values) : updateExpense(id, values))
  } catch (error) {
    if (getErrorStatus(error) !== 404) throw error
    // An edit's 404 can be the expense or the category, and has no code to tell them apart
    if (id !== null) await checkExpenseExists(id)
    throw new ExpenseCategoryGoneError()
  }
}

export function useSaveExpense() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: saveExpense,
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
    // The page is out of date. Not awaited, so the couple sees what happened right away
    onError: (error) => {
      if (error instanceof ExpenseGoneError) {
        void queryClient.invalidateQueries({ queryKey: planningKeys.expenses() })
        void queryClient.invalidateQueries({ queryKey: planningKeys.summary() })
      } else if (error instanceof ExpenseCategoryGoneError) {
        void queryClient.invalidateQueries({ queryKey: planningKeys.summary() })
        void queryClient.invalidateQueries({ queryKey: planningKeys.categories() })
      }
    },
  })
}
