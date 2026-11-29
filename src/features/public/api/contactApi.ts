import { api } from '../../../lib/axios'
import type { ContactMessageRequest, ContactMessageResponse } from '../types/contact'

// Public, no login needed; 201 on success
export async function submitContactMessage(body: ContactMessageRequest) {
  const { data } = await api.post<ContactMessageResponse>('/contact', body)
  return data
}
