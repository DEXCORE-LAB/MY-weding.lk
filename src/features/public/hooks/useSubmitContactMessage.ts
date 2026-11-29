import { useMutation } from '@tanstack/react-query'
import { submitContactMessage } from '../api/contactApi'

// Nothing is cached, so there's no query to invalidate afterwards
export function useSubmitContactMessage() {
  return useMutation({ mutationFn: submitContactMessage })
}
