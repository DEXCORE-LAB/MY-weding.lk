import { useMutation, useQueryClient } from '@tanstack/react-query'
import { changeTaskStatus, createTask } from '../api/tasksApi'
import type { Task, TaskRequest, TaskStatusRequest } from '../types/task'
import { planningKeys } from './planningKeys'

type CreateTaskInput = {
  task: TaskRequest
  // Set when "Add vendor manually" was chosen: a second call after the create
  externalVendor: TaskStatusRequest | null
}

// The task was saved, but the outside vendor PATCH failed. The task is kept (LP)
export class ExternalVendorNotAddedError extends Error {
  readonly task: Task

  constructor(task: Task) {
    super('Task saved, but the outside vendor was not added')
    this.task = task
  }
}

export function useCreateTask() {
  const queryClient = useQueryClient()

  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: planningKeys.taskList() }),
      queryClient.invalidateQueries({ queryKey: planningKeys.summary() }),
    ])

  return useMutation({
    mutationFn: async ({ task, externalVendor }: CreateTaskInput) => {
      const created = await createTask(task)
      // The task exists now, whatever happens next
      void refresh()
      if (!externalVendor) return created

      try {
        return await changeTaskStatus(created.id, externalVendor)
      } catch {
        throw new ExternalVendorNotAddedError(created)
      }
    },

    onSuccess: async (saved) => {
      queryClient.setQueryData(planningKeys.taskDetail(saved.id), saved)
      await refresh()
    },
  })
}
