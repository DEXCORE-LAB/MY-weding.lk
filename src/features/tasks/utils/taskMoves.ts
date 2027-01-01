import type { Task, TaskStatus } from '../types/task'

type MoveCheck = Pick<Task, 'status' | 'selectedVendorPackageId'>

// Copy of COUPLE_MOVES in the backend TaskStatusRules. The backend still checks every move.
// Booking statuses are never a target; AWAITING_* belong to the booking flow
const COUPLE_MOVES: Record<TaskStatus, readonly TaskStatus[]> = {
  NO_VENDOR: ['EXTERNAL_VENDOR', 'COMPLETED'],
  // EXTERNAL_VENDOR -> EXTERNAL_VENDOR = edit the outside vendor's details
  EXTERNAL_VENDOR: ['EXTERNAL_VENDOR', 'NO_VENDOR', 'COMPLETED'],
  CONFIRMED: ['COMPLETED'],
  // Reopen, only without a package (checked below)
  COMPLETED: ['NO_VENDOR', 'EXTERNAL_VENDOR'],
  CANCELLED: ['NO_VENDOR'],
  AWAITING_VENDOR: [],
  AWAITING_PAYMENT: [],
}

// Package set and not cancelled
export function hasActivePackage(task: MoveCheck) {
  return task.selectedVendorPackageId !== null && task.status !== 'CANCELLED'
}

// Statuses where a task can have no vendor at all
const SELF_TASK_STATUSES: readonly TaskStatus[] = ['NO_VENDOR', 'COMPLETED', 'CANCELLED']

// Edit form's "Self task" box (LP): only for a task with no vendor of any kind, so editing
// never hides an outside vendor or a package (even a cancelled one)
export function canToggleSelfTask(
  task: Pick<Task, 'status' | 'selectedVendorPackageId' | 'externalVendorName'>,
) {
  return (
    task.externalVendorName === null &&
    task.selectedVendorPackageId === null &&
    SELF_TASK_STATUSES.includes(task.status)
  )
}

export function canMoveTo(task: MoveCheck, to: TaskStatus) {
  if (!COUPLE_MOVES[task.status].includes(to)) return false
  // With an active package the couple may only mark a confirmed booking as done
  return !hasActivePackage(task) || task.status === 'CONFIRMED'
}

export function getAllowedMoves(task: MoveCheck) {
  return COUPLE_MOVES[task.status].filter((to) => canMoveTo(task, to))
}

// For the row's done circle and the "Mark as done" button
export function canMarkDone(task: MoveCheck) {
  return canMoveTo(task, 'COMPLETED')
}

// Delete is blocked by an active package too
export function canDeleteTask(task: MoveCheck) {
  return !hasActivePackage(task)
}

// Default tasks keep their category for good (SMW-143), the others while they have a package
export function canChangeVendorCategory(task: MoveCheck & Pick<Task, 'defaultTask'>) {
  return !task.defaultTask && !hasActivePackage(task)
}
