import type { Task } from '../types/task'

// Who does the task, for the list and the details page.
// null with a package: package details stay hidden until Sprint 3 (LP)
export function getVendorText(
  task: Pick<Task, 'externalVendorName' | 'selectedVendorPackageId' | 'vendorCategoryId'>,
) {
  if (task.selectedVendorPackageId !== null) return null
  if (task.externalVendorName) return task.externalVendorName
  return task.vendorCategoryId === null ? 'Self task' : 'No vendor selected'
}
