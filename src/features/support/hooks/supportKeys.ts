import type { SupportTicketListParams } from '../types/support'

// Query keys for the user's own tickets
export const supportKeys = {
  all: ['support'] as const,
  lists: () => [...supportKeys.all, 'list'] as const,
  list: ({ page, size }: SupportTicketListParams) =>
    [...supportKeys.lists(), { page, size }] as const,
  detail: (id: number) => [...supportKeys.all, 'detail', id] as const,
}
