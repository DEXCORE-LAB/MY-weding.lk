import type { Task } from '../types/task'

// Open tasks: earliest due date first, then the ones without a date in the list's own order
export function getNextTasks<T extends Pick<Task, 'status' | 'dueDate'>>(tasks: readonly T[]) {
  return tasks
    .filter((task) => task.status !== 'COMPLETED' && task.status !== 'CANCELLED')
    .sort((a, b) => {
      if (a.dueDate === b.dueDate) return 0
      if (a.dueDate === null) return 1
      if (b.dueDate === null) return -1
      // yyyy-mm-dd compares fine as text
      return a.dueDate < b.dueDate ? -1 : 1
    })
}
