import type { Task, TaskStatus } from '../types/task'

// Labels from the design (LP, SMW-108)
const STATUS_LABELS: Record<TaskStatus, string> = {
  NO_VENDOR: 'No vendor yet',
  EXTERNAL_VENDOR: 'Outside vendor',
  AWAITING_VENDOR: 'Awaiting vendor',
  // The vendor accepted; "Awaiting payment" once payments exist (LP, SMW-135)
  AWAITING_PAYMENT: 'Accepted',
  CONFIRMED: 'Confirmed',
  COMPLETED: 'Done',
  CANCELLED: 'Cancelled',
}

// A NO_VENDOR task without a vendor category doesn't need a vendor at all
export function getTaskStatusLabel(task: Pick<Task, 'status' | 'vendorCategoryId'>) {
  if (task.status === 'NO_VENDOR' && task.vendorCategoryId === null) return 'Self task'
  return STATUS_LABELS[task.status]
}

// Filter chips; the value is kept in the URL (?filter=in-progress)
export const TASK_FILTERS = ['all', 'to-do', 'in-progress', 'done'] as const

export type TaskFilter = (typeof TASK_FILTERS)[number]

export const TASK_FILTER_LABELS: Record<TaskFilter, string> = {
  all: 'All',
  'to-do': 'To do',
  'in-progress': 'In progress',
  done: 'Done',
}

// Cancelled tasks only show under "All"
const FILTER_STATUSES: Record<Exclude<TaskFilter, 'all'>, readonly TaskStatus[]> = {
  'to-do': ['NO_VENDOR'],
  'in-progress': ['EXTERNAL_VENDOR', 'AWAITING_VENDOR', 'AWAITING_PAYMENT', 'CONFIRMED'],
  done: ['COMPLETED'],
}

// Anything unknown in the URL falls back to "All"
export function parseTaskFilter(value: string | null): TaskFilter {
  return TASK_FILTERS.find((filter) => filter === value) ?? 'all'
}

// Added to links between the list and a task, so the chosen chip isn't lost
export function taskFilterQuery(filter: TaskFilter) {
  return filter === 'all' ? '' : `?filter=${filter}`
}

export function matchesTaskFilter(task: Pick<Task, 'status'>, filter: TaskFilter) {
  return filter === 'all' || FILTER_STATUSES[filter].includes(task.status)
}

export function countTasksByFilter(tasks: readonly Pick<Task, 'status'>[]) {
  const counts: Record<TaskFilter, number> = { all: 0, 'to-do': 0, 'in-progress': 0, done: 0 }
  for (const filter of TASK_FILTERS) {
    counts[filter] = tasks.filter((task) => matchesTaskFilter(task, filter)).length
  }
  return counts
}
