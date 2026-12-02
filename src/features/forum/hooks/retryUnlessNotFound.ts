import { getErrorStatus } from '../../../utils/getErrorStatus'

const MAX_RETRIES = 1

// A 404 won't change on retry; other errors get the usual one retry
export function retryUnlessNotFound(failureCount: number, error: unknown) {
  return getErrorStatus(error) !== 404 && failureCount < MAX_RETRIES
}
