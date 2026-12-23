import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getErrorCode } from '../../../utils/getErrorCode'
import { closeAdminTicket, sendAdminReply } from '../api/adminSupportApi'
import { SUPPORT_TICKET_CLOSED } from '../constants/supportTexts'
import type { AdminTicketDetail, SendMessageVariables } from '../types/support'
import { adminSupportKeys } from './adminSupportKeys'

// Reply and close
export function useAdminTicketActions() {
  const queryClient = useQueryClient()

  // Both answer with the whole ticket: show it right away, then refresh the lists and tab counts
  const saveTicket = async (ticket: AdminTicketDetail) => {
    // A refresh that started earlier would put the old ticket back
    await queryClient.cancelQueries({ queryKey: adminSupportKeys.detail(ticket.id) })
    queryClient.setQueryData(adminSupportKeys.detail(ticket.id), ticket)
    void queryClient.invalidateQueries({ queryKey: adminSupportKeys.lists() })
  }

  const reply = useMutation({
    mutationFn: ({ ticketId, body }: SendMessageVariables) => sendAdminReply(ticketId, body),
    onSuccess: saveTicket,
    onError: (error) => {
      // Closed by the user or another admin: load the real status
      if (getErrorCode(error) === SUPPORT_TICKET_CLOSED) {
        void queryClient.invalidateQueries({ queryKey: adminSupportKeys.all })
      }
    },
  })

  const close = useMutation({ mutationFn: closeAdminTicket, onSuccess: saveTicket })

  return { reply, close }
}
