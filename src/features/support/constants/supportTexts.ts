import type { SupportCategory, SupportTicketStatus } from '../types/support'

export const SUPPORT_CATEGORIES = [
  'ACCOUNT',
  'TECHNICAL',
  'COMPLAINT',
  'OTHER',
] as const satisfies readonly SupportCategory[]

export const SUPPORT_CATEGORY_LABELS: Record<SupportCategory, string> = {
  ACCOUNT: 'Account',
  TECHNICAL: 'Technical',
  COMPLAINT: 'Complaint',
  OTHER: 'Other',
}

export const SUPPORT_STATUS_LABELS: Record<SupportTicketStatus, string> = {
  OPEN: 'Open',
  ANSWERED: 'Answered',
  CLOSED: 'Closed',
}

// Same limits as the backend
export const SUBJECT_MAX = 120
export const MESSAGE_MAX = 2000

// ErrorResponse.code, 409: a message in a closed ticket
export const SUPPORT_TICKET_CLOSED = 'SUPPORT_TICKET_CLOSED'
