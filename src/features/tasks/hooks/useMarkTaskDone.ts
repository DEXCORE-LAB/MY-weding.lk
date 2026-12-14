import { useMutation, useQueryClient } from '@tanstack/react-query'
import { changeTaskStatus } from '../api/tasksApi'
import { TASK_ERROR_CODES } from '../constants/taskErrorCodes'
import type { Task } from '../types/task'
import { notify } from '../../../lib/notify'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { planningKeys } from './planningKeys'

type Options = {
  // Called once the list is fresh again, e.g. to move focus (the row may be gone by then)
  onDone?: (task: Task) => void
}

// PATCH to COMPLETED. Toasts live here, not in mutate(), because the row can unmount
// before mutate's own callbacks would run
export function useMarkTaskDone({ onDone }: Options = {}) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (task: Task) => changeTaskStatus(task.id, { status: 'COMPLETED' }),

    // Awaited, so the circle stays busy until the list shows the new status
    onSuccess: async (updated) => {
      queryClient.setQueryData(planningKeys.taskDetail(updated.id), updated)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: planningKeys.taskList() }),
        queryClient.invalidateQueries({ queryKey: planningKeys.summary() }),
      ])
      notify.success(`"${updated.title}" is done`)
      onDone?.(updated)
    },

    onError: async (error, task) => {
      if (getErrorStatus(error) === 404) {
        notify.error('This task no longer exists.')
        queryClient.removeQueries({ queryKey: planningKeys.taskDetail(task.id) })
        await queryClient.invalidateQueries({ queryKey: planningKeys.taskList() })
        return
      }
      if (getErrorCode(error) === TASK_ERROR_CODES.TASK_STATUS_CHANGE_NOT_ALLOWED) {
        // The backend message says why; the task probably changed somewhere else
        notify.error(error)
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: planningKeys.taskList() }),
          queryClient.invalidateQueries({ queryKey: planningKeys.taskDetail(task.id) }),
        ])
        return
      }
      notify.error(error, "Couldn't mark the task as done. Please try again.")
    },
  })
}
