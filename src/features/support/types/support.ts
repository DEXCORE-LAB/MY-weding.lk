export type SupportCategory = 'ACCOUNT' | 'TECHNICAL' | 'COMPLAINT' | 'OTHER'

// CLOSED is final
export type SupportTicketStatus = 'OPEN' | 'ANSWERED' | 'CLOSED'

export type SupportTicketSummary = {
  id: number
  category: SupportCategory
  subject: string
  status: SupportTicketStatus
  createdAt: string
  // Last message or status change
  updatedAt: string
}

export type SupportMessage = {
  id: number
  // Written by an admin; the backend never says which one
  fromSupport: boolean
  message: string
  createdAt: string
}

// Messages are oldest first
export type SupportTicketDetail = SupportTicketSummary & { messages: SupportMessage[] }

export type SupportTicketListParams = {
  page: number
  size: number
}

export type CreateSupportTicketRequest = {
  category: SupportCategory
  subject: string
  message: string
}

export type SupportMessageRequest = {
  message: string
}

export type SendMessageVariables = {
  ticketId: number
  body: SupportMessageRequest
}

// Admin endpoints also say who opened the ticket; only these two roles can
export type SupportTicketUser = {
  userName: string
  userRole: 'COUPLE' | 'VENDOR'
}

export type AdminTicketSummary = SupportTicketSummary & SupportTicketUser

export type AdminTicketDetail = SupportTicketDetail & SupportTicketUser

// The tabs of the admin list
export type AdminTicketFilter = 'ALL' | SupportTicketStatus

export type AdminTicketListParams = SupportTicketListParams & { status: AdminTicketFilter }
