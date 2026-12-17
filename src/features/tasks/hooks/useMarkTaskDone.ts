import { useMutation, useQueryClient } from '@tanstack/react-query'
import { changeTaskStatus } from '../api/tasksApi'
import { STATUS_CHANGED_ELSEWHERE, TASK_ERROR_CODES } from '../constants/taskErrorCodes'
import type { Task } from '../types/task'
import { notify } from '../../../lib/notify'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { planningKeys } from './planningKeys'
import { useTaskGone } from './useTaskGone'

type Options = {
  // Called once the list is fresh again, e.g. to move focus (the row may be gone by then)
  onDone?: (task: Task) => void
  // Details page only: called when the task no longer exists, to leave the page
  onGone?: () => void
}

// PATCH to COMPLETED, for the list's circle and the details page. Toasts live here, not in
// mutate(), because the row can unmount before mutate's own callbacks would run
export function useMarkTaskDone({ onDone, onGone }: Options = {}) {
  const queryClient = useQueryClient()
  const taskGone = useTaskGone(onGone)

  const refreshLists = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: planningKeys.taskList() }),
      queryClient.invalidateQueries({ queryKey: planningKeys.summary() }),
    ])

  return useMutation({
    mutationFn: (task: Task) => changeTaskStatus(task.id, { status: 'COMPLETED' }),

    // Awaited, so the button stays busy until the list shows the new status
    onSuccess: async (updated) => {
      queryClient.setQueryData(planningKeys.taskDetail(updated.id), updated)
      await refreshLists()
      notify.success(`"${updated.title}" is done`)
      onDone?.(updated)
    },

    onError: async (error, task) => {
      if (getErrorStatus(error) === 404) {
        notify.error('This task no longer exists.')
        taskGone(task)
        return
      }
      if (getErrorCode(error) === TASK_ERROR_CODES.TASK_STATUS_CHANGE_NOT_ALLOWED) {
        notify.error(STATUS_CHANGED_ELSEWHERE)
        await Promise.all([
          refreshLists(),
          queryClient.invalidateQueries({ queryKey: planningKeys.taskDetail(task.id) }),
        ])
        return
      }
      notify.error(error, "Couldn't mark the task as done. Please try again.")
    },
  })
}
