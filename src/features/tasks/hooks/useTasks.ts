import { useQuery } from '@tanstack/react-query'
import { getTasks } from '../api/tasksApi'
import { planningKeys } from './planningKeys'

// The full list once; chips filter and count it on the client
export function useTasks() {
  return useQuery({
    queryKey: planningKeys.taskList(),
    queryFn: ({ signal }) => getTasks(signal),
  })
}
