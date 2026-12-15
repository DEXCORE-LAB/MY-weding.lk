import { useMutation, useQueryClient } from '@tanstack/react-query'
import { setBudget } from '../api/budgetApi'
import { planningKeys } from './planningKeys'

// The PUT only returns the total; remaining and the warnings come from the summary
export function useSetBudget() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: setBudget,
    // Awaited, so the page has the new numbers when the modal closes
    onSuccess: () => queryClient.invalidateQueries({ queryKey: planningKeys.summary() }),
  })
}
