import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getSupportTickets } from '../api/supportApi'
import type { SupportTicketListParams } from '../types/support'
import { supportKeys } from './supportKeys'

// Always checked again when opened or focused: an answer can come at any time
export function useSupportTickets(params: SupportTicketListParams) {
  return useQuery({
    queryKey: supportKeys.list(params),
    queryFn: ({ signal }) => getSupportTickets(params, signal),
    placeholderData: keepPreviousData,
    staleTime: 0,
    refetchOnWindowFocus: true,
  })
}
