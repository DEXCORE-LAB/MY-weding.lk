import { useQuery } from '@tanstack/react-query'
import { getBudgetSummary } from '../api/budgetApi'
import { planningKeys } from './planningKeys'

export function useBudgetSummary() {
  return useQuery({
    queryKey: planningKeys.summary(),
    queryFn: ({ signal }) => getBudgetSummary(signal),
    // A vendor's answer changes the numbers too
    refetchOnMount: 'always',
  })
}
