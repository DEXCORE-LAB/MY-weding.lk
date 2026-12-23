import { useQuery } from '@tanstack/react-query'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { getSupportTicket } from '../api/supportApi'
import { supportKeys } from './supportKeys'

// null = not a ticket id, so no request
export function parseTicketId(raw: string | undefined) {
  const id = raw !== undefined && /^\d+$/.test(raw) ? Number(raw) : 0
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

export function useSupportTicket(id: number | null) {
  return useQuery({
    queryKey: supportKeys.detail(id ?? 0),
    queryFn: ({ signal }) => getSupportTicket(id!, signal),
    enabled: id !== null,
    // A 404 won't change on retry
    retry: (failureCount, error) => getErrorStatus(error) !== 404 && failureCount < 1,
    staleTime: 0,
    refetchOnWindowFocus: true,
  })
}
