import axios from 'axios'

// ErrorResponse.code of a failed request (e.g. 'RESEND_COOLDOWN'), or undefined if there is none
export function getErrorCode(error: unknown) {
  if (!axios.isAxiosError(error)) return undefined
  const data: unknown = error.response?.data
  if (typeof data !== 'object' || data === null || !('code' in data)) return undefined
  return typeof data.code === 'string' ? data.code : undefined
}
