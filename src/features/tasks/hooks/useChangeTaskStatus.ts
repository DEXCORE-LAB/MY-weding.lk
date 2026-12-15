import { useMutation, useQueryClient } from '@tanstack/react-query'
import { changeTaskStatus } from '../api/tasksApi'
import { TASK_ERROR_CODES } from '../constants/taskErrorCodes'
import type { Task, TaskStatusRequest } from '../types/task'
import { notify } from '../../../lib/notify'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { planningKeys } from './planningKeys'
import { useTaskGone } from './useTaskGone'

type Options = {
  // Called when the task no longer exists, to leave its page
  onGone: () => void
}

type ChangeStatusInput = {
  task: Task
  request: TaskStatusRequest
}

// For the "Change status" dialog, which shows the errors itself (toasts sit behind it).
// Call it from the page, not the dialog: useTaskGone cleans up when its owner unmounts
export function useChangeTaskStatus({ onGone }: Options) {
  const queryClient = useQueryClient()
  const taskGone = useTaskGone(onGone)

  const refreshLists = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: planningKeys.taskList() }),
      queryClient.invalidateQueries({ queryKey: planningKeys.summary() }),
    ])

  return useMutation({
    mutationFn: ({ task, request }: ChangeStatusInput) => changeTaskStatus(task.id, request),

    // Not awaited: the page already has the new task, so the dialog can close
    onSuccess: (updated) => {
      queryClient.setQueryData(planningKeys.taskDetail(updated.id), updated)
      void refreshLists()
    },

    onError: async (error, { task }) => {
      if (getErrorStatus(error) === 404) {
        notify.error('This task no longer exists.')
        taskGone(task)
        return
      }
      if (getErrorCode(error) === TASK_ERROR_CODES.TASK_STATUS_CHANGE_NOT_ALLOWED) {
        void refreshLists()
        // Awaited, so the dialog has the new status when it shows the message
        await queryClient.invalidateQueries({ queryKey: planningKeys.taskDetail(task.id) })
      }
    },
  })
}
