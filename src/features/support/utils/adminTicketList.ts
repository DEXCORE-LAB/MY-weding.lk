import { SUPPORT_STATUS_LABELS } from '../constants/supportTexts'
import type { AdminTicketFilter, SupportTicketUser } from '../types/support'

// Tab order; Open is the default, because those wait for a reply
export const ADMIN_TICKET_FILTERS: { value: AdminTicketFilter; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'OPEN', label: SUPPORT_STATUS_LABELS.OPEN },
  { value: 'ANSWERED', label: SUPPORT_STATUS_LABELS.ANSWERED },
  { value: 'CLOSED', label: SUPPORT_STATUS_LABELS.CLOSED },
]

const DEFAULT_FILTER: AdminTicketFilter = 'OPEN'

// Bad values mean the default tab
export function parseAdminTicketFilter(params: URLSearchParams): AdminTicketFilter {
  const raw = params.get('status')
  return ADMIN_TICKET_FILTERS.find(({ value }) => value === raw)?.value ?? DEFAULT_FILTER
}

// The default tab and page 1 are left out; page is 0-based here, 1-based in the URL
export function adminTicketQuery(status: AdminTicketFilter, page = 0) {
  const params = new URLSearchParams()
  if (status !== DEFAULT_FILTER) params.set('status', status)
  if (page > 0) params.set('page', String(page + 1))
  const search = params.toString()
  return search ? `?${search}` : ''
}

export function roleLabel(role: SupportTicketUser['userRole']) {
  return role === 'VENDOR' ? 'Vendor' : 'Couple'
}

// "Couple · Nimal Perera"
export function ticketPerson({ userName, userRole }: SupportTicketUser) {
  return `${roleLabel(userRole)} · ${userName}`
}

export const ADMIN_TICKET_TEXTS = {
  notFound: 'The link may be wrong. Choose a ticket from the list.',
  closed: 'This ticket is closed. The user can open a new one if they need more help.',
  confirmClose:
    "The user can still read it, but a closed ticket can't be opened again or get new messages.",
}
