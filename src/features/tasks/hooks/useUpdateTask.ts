import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateTask } from '../api/tasksApi'
import type { TaskRequest } from '../types/task'
import { planningKeys } from './planningKeys'

type UpdateTaskInput = {
  id: number
  // Every field, incl. the current vendorCategoryId; never displayOrder
  body: TaskRequest
}

export function useUpdateTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, body }: UpdateTaskInput) => updateTask(id, body),

    onSuccess: async (saved) => {
      queryClient.setQueryData(planningKeys.taskDetail(saved.id), saved)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: planningKeys.taskList() }),
        queryClient.invalidateQueries({ queryKey: planningKeys.summary() }),
      ])
    },
  })
}
