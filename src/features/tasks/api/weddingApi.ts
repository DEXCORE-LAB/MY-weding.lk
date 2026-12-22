import { api } from '../../../lib/axios'
import type { WeddingDetails } from '../types/wedding'

export async function getWeddingDetails(signal?: AbortSignal) {
  const { data } = await api.get<WeddingDetails>('/couple/wedding', { signal })
  return data
}

// Replaces all three fields: null clears one
export async function saveWeddingDetails(body: WeddingDetails) {
  const { data } = await api.put<WeddingDetails>('/couple/wedding', body)
  return data
}
