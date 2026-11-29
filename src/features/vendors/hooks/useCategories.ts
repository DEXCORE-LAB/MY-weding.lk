import { useQuery } from '@tanstack/react-query'
import { getCategories } from '../api/vendorsApi'
import { categoryKeys } from './vendorKeys'

// Categories hardly ever change, so fetch them once per visit
export function useCategories() {
  return useQuery({
    queryKey: categoryKeys.all,
    queryFn: ({ signal }) => getCategories(signal),
    staleTime: Infinity,
    gcTime: Infinity,
  })
}
