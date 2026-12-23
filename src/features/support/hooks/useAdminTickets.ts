import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getAdminTickets } from '../api/adminSupportApi'
import type { AdminTicketListParams } from '../types/support'
import { adminSupportKeys } from './adminSupportKeys'

// Always checked again when opened or focused: a message can come at any time
export function useAdminTickets(params: AdminTicketListParams) {
  return useQuery({
    queryKey: adminSupportKeys.list(params),
    queryFn: ({ signal }) => getAdminTickets(params, signal),
    placeholderData: keepPreviousData,
    staleTime: 0,
    refetchOnWindowFocus: true,
  })
}
