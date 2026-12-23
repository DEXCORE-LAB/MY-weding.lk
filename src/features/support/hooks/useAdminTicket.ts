import { useQuery } from '@tanstack/react-query'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { getAdminTicket } from '../api/adminSupportApi'
import { adminSupportKeys } from './adminSupportKeys'

// id null = not a ticket id, so no request
export function useAdminTicket(id: number | null) {
  return useQuery({
    queryKey: adminSupportKeys.detail(id ?? 0),
    queryFn: ({ signal }) => getAdminTicket(id!, signal),
    enabled: id !== null,
    // A 404 won't change on retry
    retry: (failureCount, error) => getErrorStatus(error) !== 404 && failureCount < 1,
    staleTime: 0,
    refetchOnWindowFocus: true,
  })
}
