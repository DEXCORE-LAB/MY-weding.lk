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
