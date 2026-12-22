import { useQuery } from '@tanstack/react-query'
import { getWeddingDetails } from '../api/weddingApi'
import { planningKeys } from './planningKeys'

export function useWeddingDetails() {
  return useQuery({
    queryKey: planningKeys.wedding(),
    queryFn: ({ signal }) => getWeddingDetails(signal),
    // The partner may have changed it, and a save replaces every field
    refetchOnMount: 'always',
  })
}
