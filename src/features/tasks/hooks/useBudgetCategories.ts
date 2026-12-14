import { useQuery } from '@tanstack/react-query'
import { getBudgetCategories } from '../api/budgetApi'
import { planningKeys } from './planningKeys'

// The couple's budget categories, in backend order
export function useBudgetCategories() {
  return useQuery({
    queryKey: planningKeys.categories(),
    queryFn: ({ signal }) => getBudgetCategories(signal),
  })
}
