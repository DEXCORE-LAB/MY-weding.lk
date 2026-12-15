import { useEffect, useRef } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteTask } from '../api/tasksApi'
import { TASK_ERROR_CODES } from '../constants/taskErrorCodes'
import type { Task } from '../types/task'
import { notify } from '../../../lib/notify'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { planningKeys } from './planningKeys'

type Options = {
  // Called when the task no longer exists, to leave its page
  onGone: () => void
}

export function useDeleteTask({ onGone }: Options) {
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

  return useMutation({
    // Already deleted elsewhere isn't an error to retry, so it doesn't reach the modal
    mutationFn: async (task: Task) => {
      try {
        await deleteTask(task.id)
        return 'deleted'
      } catch (error) {
        if (getErrorStatus(error) === 404) return 'missing'
        throw error
      }
    },

    onSuccess: (result, task) => {
      if (result === 'deleted') notify.success(`"${task.title}" deleted`)
      else notify.error('This task no longer exists.')

      goneId.current = task.id
      // So the old row doesn't flash while the list refreshes
      queryClient.setQueryData<Task[]>(planningKeys.taskList(), (tasks) =>
        tasks?.filter((t) => t.id !== task.id),
      )
      void queryClient.invalidateQueries({ queryKey: planningKeys.taskList() })
      void queryClient.invalidateQueries({ queryKey: planningKeys.summary() })
      onGone()
    },

    // The modal shows the message; here we only refresh the task behind it
    onError: (error, task) => {
      if (getErrorCode(error) !== TASK_ERROR_CODES.TASK_DELETE_NOT_ALLOWED) return
      void queryClient.invalidateQueries({ queryKey: planningKeys.taskDetail(task.id) })
      void queryClient.invalidateQueries({ queryKey: planningKeys.taskList() })
    },
  })
}
