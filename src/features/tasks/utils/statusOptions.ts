import type { Task, TaskStatusRequest } from '../types/task'
import { isStatusLocked } from './statusLock'
import { canMoveTo } from './taskMoves'

// One choice in the "Change status" dialog. Texts are LP's
export type StatusOption = {
  label: string
  // Small line under the select
  hint?: string
  // Shows the delete warning and makes Save red
  deletesVendor?: boolean
  // Shows the outside vendor fields; the form adds them to the request
  showsVendorFields?: boolean
  request: TaskStatusRequest
  toast: (title: string) => string
}

const SELF_TASK_HINT = 'Need a vendor? Turn off Self task in Edit task first.'
// A default task can't be changed there (SMW-143)
const DEFAULT_SELF_TASK_HINT = 'Need a vendor? Add your own task for it.'

const openAgainToast = (title: string) => `"${title}" is open again`

const MARK_AS_DONE: StatusOption = {
  label: 'Mark as done',
  hint: 'The task moves to Done. You can reopen it later.',
  request: { status: 'COMPLETED' },
  toast: (title) => `"${title}" is done`,
}

function getOptionsFor(task: Task): StatusOption[] {
  switch (task.status) {
    case 'NO_VENDOR':
      // Self task
      if (task.vendorCategoryId === null) {
        const hint = task.defaultTask ? DEFAULT_SELF_TASK_HINT : SELF_TASK_HINT
        return [{ ...MARK_AS_DONE, hint: `${MARK_AS_DONE.hint} ${hint}` }]
      }
      return [
        {
          label: 'Add an outside vendor',
          hint: "The task moves to Outside vendor. Enter the vendor's details below.",
          showsVendorFields: true,
          request: { status: 'EXTERNAL_VENDOR' },
          toast: (title) => `Outside vendor added to "${title}"`,
        },
        MARK_AS_DONE,
      ]

    case 'EXTERNAL_VENDOR':
      return [
        {
          label: "Change the vendor's details",
          hint: "Update the vendor's details below.",
          showsVendorFields: true,
          request: { status: 'EXTERNAL_VENDOR' },
          toast: () => 'Vendor details saved',
        },
        {
          label: 'Remove the outside vendor',
          deletesVendor: true,
          request: { status: 'NO_VENDOR' },
          toast: (title) => `Outside vendor removed from "${title}"`,
        },
        MARK_AS_DONE,
      ]

    case 'COMPLETED':
      if (task.externalVendorName === null) {
        return [
          {
            label: 'Reopen',
            hint: 'The task is open again.',
            request: { status: 'NO_VENDOR' },
            toast: openAgainToast,
          },
        ]
      }
      return [
        {
          label: 'Reopen and keep the vendor',
          hint: "The task is open again, with the vendor's saved details.",
          // Left out = cleared, so send what's saved
          request: {
            status: 'EXTERNAL_VENDOR',
            externalVendorName: task.externalVendorName,
            externalVendorContact: task.externalVendorContact,
            externalPrice: task.externalPrice,
          },
          toast: openAgainToast,
        },
        {
          label: 'Reopen without a vendor',
          deletesVendor: true,
          request: { status: 'NO_VENDOR' },
          toast: openAgainToast,
        },
      ]

    case 'CANCELLED':
      return [
        {
          label: 'Look for a new vendor',
          hint: 'The task is open again, so you can choose another vendor.',
          request: { status: 'NO_VENDOR' },
          toast: openAgainToast,
        },
      ]

    default:
      return []
  }
}

// Empty for a locked task. taskMoves.ts has the last word on what's allowed
export function getStatusOptions(task: Task) {
  if (isStatusLocked(task)) return []
  return getOptionsFor(task).filter((option) => canMoveTo(task, option.request.status))
}

// Each option of a task has its own target status, so that's the select's value
export function findStatusOption(options: StatusOption[], status: string) {
  return options.find((option) => option.request.status === status)
}
