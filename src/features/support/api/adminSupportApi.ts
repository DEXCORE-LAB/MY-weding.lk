import { api } from '../../../lib/axios'
import type { PageResponse } from '../../../types/page'
import type {
  AdminTicketDetail,
  AdminTicketListParams,
  AdminTicketSummary,
  SupportMessageRequest,
} from '../types/support'

const ADMIN_TICKETS_URL = '/admin/support/tickets'

// Everyone's tickets, latest activity first; page is 0-based
export async function getAdminTickets(
  { status, page, size }: AdminTicketListParams,
  signal?: AbortSignal,
) {
  const { data } = await api.get<PageResponse<AdminTicketSummary>>(ADMIN_TICKETS_URL, {
    // No status = all
    params: { status: status === 'ALL' ? undefined : status, page, size },
    signal,
  })
  return data
}

export async function getAdminTicket(id: number, signal?: AbortSignal) {
  const { data } = await api.get<AdminTicketDetail>(`${ADMIN_TICKETS_URL}/${id}`, { signal })
  return data
}

// The ticket becomes ANSWERED; 409 SUPPORT_TICKET_CLOSED when closed
export async function sendAdminReply(id: number, body: SupportMessageRequest) {
  const { data } = await api.post<AdminTicketDetail>(`${ADMIN_TICKETS_URL}/${id}/messages`, body)
  return data
}

// Fine if it's closed already
export async function closeAdminTicket(id: number) {
  const { data } = await api.post<AdminTicketDetail>(`${ADMIN_TICKETS_URL}/${id}/close`)
  return data
}
