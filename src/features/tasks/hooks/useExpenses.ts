import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { getExpenses } from '../api/budgetApi'
import type { ExpenseListParams } from '../types/budget'
import { planningKeys } from './planningKeys'

// One page of expenses, in backend order (newest paid first, no date last)
export function useExpenses(params: ExpenseListParams) {
  return useQuery({
    queryKey: planningKeys.expenseList(params),
    queryFn: ({ signal }) => getExpenses(params, signal),
    // The old rows stay while the next page or category loads
    placeholderData: keepPreviousData,
    // 404 = the category is gone; a second try won't help
    retry: (failureCount, error) => getErrorStatus(error) !== 404 && failureCount < 1,
  })
}
