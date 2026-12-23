import { api } from '../../../lib/axios'
import type { PageResponse } from '../../../types/page'
import type {
  CreateSupportTicketRequest,
  SupportMessageRequest,
  SupportTicketDetail,
  SupportTicketListParams,
  SupportTicketSummary,
} from '../types/support'

const TICKETS_URL = '/support/tickets'

// The user's own tickets, latest activity first; page is 0-based
export async function getSupportTickets(
  { page, size }: SupportTicketListParams,
  signal?: AbortSignal,
) {
  const { data } = await api.get<PageResponse<SupportTicketSummary>>(TICKETS_URL, {
    params: { page, size },
    signal,
  })
  return data
}

// Someone else's ticket -> 404
export async function getSupportTicket(id: number, signal?: AbortSignal) {
  const { data } = await api.get<SupportTicketDetail>(`${TICKETS_URL}/${id}`, { signal })
  return data
}

export async function createSupportTicket(body: CreateSupportTicketRequest) {
  const { data } = await api.post<SupportTicketDetail>(TICKETS_URL, body)
  return data
}

// The ticket becomes OPEN again; 409 SUPPORT_TICKET_CLOSED when closed
export async function sendSupportMessage(id: number, body: SupportMessageRequest) {
  const { data } = await api.post<SupportTicketDetail>(`${TICKETS_URL}/${id}/messages`, body)
  return data
}

// Fine if it's closed already
export async function closeSupportTicket(id: number) {
  const { data } = await api.post<SupportTicketDetail>(`${TICKETS_URL}/${id}/close`)
  return data
}
