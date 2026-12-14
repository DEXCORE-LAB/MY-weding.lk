// Same values as the backend TaskStatus enum
export const TASK_STATUSES = [
  'NO_VENDOR',
  'AWAITING_VENDOR',
  'AWAITING_PAYMENT',
  'CONFIRMED',
  'COMPLETED',
  'CANCELLED',
  'EXTERNAL_VENDOR',
] as const

export type TaskStatus = (typeof TASK_STATUSES)[number]

// TaskResponse. Money is LKR, dates are yyyy-mm-dd
export type Task = {
  id: number
  title: string
  // Id from GET /categories; null = a task without a vendor
  vendorCategoryId: number | null
  // One of the couple's budget categories; null = uncategorised
  budgetCategoryId: number | null
  status: TaskStatus
  // Package fields are set by booking later (SMW-109); the UI hides them for now
  selectedVendorPackageId: number | null
  selectedPrice: number | null
  externalVendorName: string | null
  externalVendorContact: string | null
  externalPrice: number | null
  // The couple's own guess, planning only
  estimatedCost: number | null
  dueDate: string | null
  displayOrder: number
  defaultTask: boolean
}

// Body of POST and PUT /couple/tasks. PUT replaces every field: null clears it.
// Leave displayOrder out to keep the task's place
export type TaskRequest = {
  title: string
  vendorCategoryId: number | null
  budgetCategoryId: number | null
  estimatedCost: number | null
  dueDate: string | null
  displayOrder?: number
}

// Body of PATCH /couple/tasks/{id}/status. External fields only with EXTERNAL_VENDOR
export type TaskStatusRequest = {
  status: TaskStatus
  externalVendorName?: string
  externalVendorContact?: string | null
  externalPrice?: number | null
}
