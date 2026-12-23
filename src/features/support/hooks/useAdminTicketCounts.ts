import { useQueries } from '@tanstack/react-query'
import { getAdminTickets } from '../api/adminSupportApi'
import type { AdminTicketFilter, SupportTicketStatus } from '../types/support'
import { adminSupportKeys } from './adminSupportKeys'

const STATUSES: SupportTicketStatus[] = ['OPEN', 'ANSWERED', 'CLOSED']

// undefined = not loaded
export type AdminTicketCounts = Record<AdminTicketFilter, number | undefined>

// No count endpoint, so ask for one row per status and read totalElements
export function useAdminTicketCounts() {
  return useQueries({
    queries: STATUSES.map((status) => {
      const params = { status, page: 0, size: 1 }
      return {
        queryKey: adminSupportKeys.list(params),
        queryFn: ({ signal }: { signal: AbortSignal }) => getAdminTickets(params, signal),
        staleTime: 0,
        refetchOnWindowFocus: true,
      }
    }),
    combine: (results): { counts: AdminTicketCounts; isError: boolean } => {
      const [OPEN, ANSWERED, CLOSED] = results.map((r) => r.data?.totalElements)
      const loaded = OPEN !== undefined && ANSWERED !== undefined && CLOSED !== undefined
      return {
        counts: { ALL: loaded ? OPEN + ANSWERED + CLOSED : undefined, OPEN, ANSWERED, CLOSED },
        isError: results.some((r) => r.isError && r.data === undefined),
      }
    },
  })
}
