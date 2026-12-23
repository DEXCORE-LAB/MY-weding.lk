import { useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import type { SupportTicketDetail } from '../types/support'
import { supportKeys } from './supportKeys'

// Every change answers with the whole ticket: show it right away, then refresh the lists
export function useSaveTicket() {
  const queryClient = useQueryClient()
  return useCallback(
    async (ticket: SupportTicketDetail) => {
      // A refresh that started earlier would put the old ticket back
      await queryClient.cancelQueries({ queryKey: supportKeys.detail(ticket.id) })
      queryClient.setQueryData(supportKeys.detail(ticket.id), ticket)
      void queryClient.invalidateQueries({ queryKey: supportKeys.lists() })
    },
    [queryClient],
  )
}
