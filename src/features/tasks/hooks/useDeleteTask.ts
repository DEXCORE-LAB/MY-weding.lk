import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteTask } from '../api/tasksApi'
import { TASK_ERROR_CODES } from '../constants/taskErrorCodes'
import type { Task } from '../types/task'
import { notify } from '../../../lib/notify'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { coupleBookingKeys } from '../../bookings/hooks/coupleBookingKeys'
import { planningKeys } from './planningKeys'
import { useTaskGone } from './useTaskGone'

type Options = {
  // Called when the task no longer exists, to leave its page
  onGone: () => void
}

export function useDeleteTask({ onGone }: Options) {
  const queryClient = useQueryClient()
  const taskGone = useTaskGone(onGone)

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
      taskGone(task)
    },

    // The modal shows the message; here we only refresh the task behind it
    onError: (error, task) => {
      if (getErrorCode(error) !== TASK_ERROR_CODES.TASK_DELETE_NOT_ALLOWED) return
      void queryClient.invalidateQueries({ queryKey: planningKeys.taskDetail(task.id) })
      void queryClient.invalidateQueries({ queryKey: planningKeys.taskList() })
      // Blocked by a request sent somewhere else, so its card has to show up
      void queryClient.invalidateQueries({ queryKey: coupleBookingKeys.all })
    },
  })
}
