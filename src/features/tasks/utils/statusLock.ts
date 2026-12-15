import type { Task } from '../types/task'
import { canMarkDone, getAllowedMoves, hasActivePackage } from './taskMoves'

type LockCheck = Pick<Task, 'status' | 'selectedVendorPackageId'>

export const STATUS_LOCK_REASON =
  "This task has a vendor package, so its status can't be changed here."

// Stricter than the backend, which lets a confirmed package task be marked as done.
// Locked until Sprint 3 (LP)
export function isStatusLocked(task: LockCheck) {
  return hasActivePackage(task) || getAllowedMoves(task).length === 0
}

// Why "Mark as done" is off; null = it works. Done tasks don't show the button,
// so cancelled is the only other case
export function getMarkDoneBlock(task: LockCheck) {
  if (isStatusLocked(task)) return STATUS_LOCK_REASON
  return canMarkDone(task) ? null : "This task is cancelled, so it can't be marked as done."
}
