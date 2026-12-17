import { useEffect, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import type { Task } from '../types/task'
import { planningKeys } from './planningKeys'

// For a task that was deleted, here or somewhere else. onGone leaves its page;
// the list doesn't need it, the row just goes away
export function useTaskGone(onGone?: () => void) {
  const queryClient = useQueryClient()
  const goneId = useRef<number | null>(null)

  // Drop the cached task only as the page closes; any earlier and it would refetch into a 404
  useEffect(
    () => () => {
      if (goneId.current !== null) {
        queryClient.removeQueries({ queryKey: planningKeys.taskDetail(goneId.current) })
      }
    },
    [queryClient],
  )

  return (task: Task) => {
    goneId.current = task.id
    // So the old row doesn't flash while the list refreshes
    queryClient.setQueryData<Task[]>(planningKeys.taskList(), (tasks) =>
      tasks?.filter((t) => t.id !== task.id),
    )
    void queryClient.invalidateQueries({ queryKey: planningKeys.taskList() })
    void queryClient.invalidateQueries({ queryKey: planningKeys.summary() })
    onGone?.()
  }
}
