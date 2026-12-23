import { useMutation } from '@tanstack/react-query'
import { createSupportTicket } from '../api/supportApi'
import { useSaveTicket } from './useSaveTicket'

export function useCreateSupportTicket() {
  return useMutation({ mutationFn: createSupportTicket, onSuccess: useSaveTicket() })
}
