import { useMutation } from '@tanstack/react-query'
import { closeSupportTicket } from '../api/supportApi'
import { useSaveTicket } from './useSaveTicket'

export function useCloseSupportTicket() {
  return useMutation({ mutationFn: closeSupportTicket, onSuccess: useSaveTicket() })
}
