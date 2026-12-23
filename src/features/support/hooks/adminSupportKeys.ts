import type { AdminTicketListParams } from '../types/support'

// Query keys for the admin page, apart from the user's own tickets
export const adminSupportKeys = {
  all: ['admin-support'] as const,
  lists: () => [...adminSupportKeys.all, 'list'] as const,
  list: ({ status, page, size }: AdminTicketListParams) =>
    [...adminSupportKeys.lists(), { status, page, size }] as const,
  detail: (id: number) => [...adminSupportKeys.all, 'detail', id] as const,
}
