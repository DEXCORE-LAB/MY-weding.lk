import axios from 'axios'
import type { ErrorResponse } from '../types/api'

const NETWORK_MESSAGE = "Can't reach the server. Check your connection and try again."
const DEFAULT_MESSAGE = 'Something went wrong. Please try again.'

function isErrorResponse(data: unknown): data is ErrorResponse {
  if (typeof data !== 'object' || data === null) return false
  const body = data as Partial<ErrorResponse>
  return typeof body.status === 'number' && typeof body.message === 'string'
}

// Safe text for users; never shows raw axios text, stack traces or JSON
export function getErrorMessage(error: unknown, fallback = DEFAULT_MESSAGE) {
  if (axios.isAxiosError(error)) {
    // No response = server down, offline or timed out (cancelled requests aren't)
    if (!error.response) return error.code === 'ERR_CANCELED' ? fallback : NETWORK_MESSAGE

    const data: unknown = error.response.data
    if (isErrorResponse(data) && data.message.trim()) return data.message
  }
  return fallback
}
