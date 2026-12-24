import { useQuery } from '@tanstack/react-query'
import { getTask } from '../api/tasksApi'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { planningKeys } from './planningKeys'

// The id from the URL; anything but a positive whole number is null, so no request is sent
export function parseTaskId(value: string | undefined) {
  return value !== undefined && /^[1-9]\d{0,14}$/.test(value) ? Number(value) : null
}

export function useTask(id: number | null) {
  return useQuery({
    queryKey: planningKeys.taskDetail(id ?? 0),
    queryFn: ({ signal }) => getTask(id ?? 0, signal),
    enabled: id !== null,
    // The vendor may have answered since the last visit
    refetchOnMount: 'always',
    // A 404 won't change on a second try
    retry: (failureCount, error) => getErrorStatus(error) !== 404 && failureCount < 1,
  })
}
