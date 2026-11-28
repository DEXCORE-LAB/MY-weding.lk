import axios from 'axios'

// HTTP status of a failed request, or undefined (network error, not an axios error)
export function getErrorStatus(error: unknown) {
  return axios.isAxiosError(error) ? error.response?.status : undefined
}
