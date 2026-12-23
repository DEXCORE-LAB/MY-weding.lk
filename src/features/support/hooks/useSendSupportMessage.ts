import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getErrorCode } from '../../../utils/getErrorCode'
import { sendSupportMessage } from '../api/supportApi'
import { SUPPORT_TICKET_CLOSED } from '../constants/supportTexts'
import type { SendMessageVariables } from '../types/support'
import { supportKeys } from './supportKeys'
import { useSaveTicket } from './useSaveTicket'

export function useSendSupportMessage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ ticketId, body }: SendMessageVariables) => sendSupportMessage(ticketId, body),
    onSuccess: useSaveTicket(),
    onError: (error) => {
      // Closed by support or in another tab: load the real status
      if (getErrorCode(error) === SUPPORT_TICKET_CLOSED) {
        void queryClient.invalidateQueries({ queryKey: supportKeys.all })
      }
    },
  })
}
