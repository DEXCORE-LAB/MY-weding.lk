import { TASK_ERROR_CODES } from '../constants/taskErrorCodes'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorMessage } from '../../../utils/getErrorMessage'

// Fields the backend's fieldErrors can name in POST / PUT /couple/tasks
export const TASK_REQUEST_FIELDS = [
  'title',
  'vendorCategoryId',
  'budgetCategoryId',
  'estimatedCost',
  'dueDate',
] as const

// Same for the outside vendor in PATCH /couple/tasks/{id}/status
export const EXTERNAL_VENDOR_FIELDS = [
  'externalVendorName',
  'externalVendorContact',
  'externalPrice',
] as const

export const BUDGET_CATEGORY_GONE = 'That budget category was deleted. Pick another one, or leave it empty.'

type TaskFieldError = {
  field: 'vendorCategoryId' | 'externalVendorName'
  message: string
}

// Error codes that belong under one field; null = not one of them
export function getTaskFieldError(error: unknown): TaskFieldError | null {
  switch (getErrorCode(error)) {
    case TASK_ERROR_CODES.UNKNOWN_VENDOR_CATEGORY:
      return { field: 'vendorCategoryId', message: 'Choose a category from the list' }
    case TASK_ERROR_CODES.TASK_CATEGORY_LOCKED:
      return { field: 'vendorCategoryId', message: getErrorMessage(error) }
    case TASK_ERROR_CODES.EXTERNAL_VENDOR_NAME_REQUIRED:
      return { field: 'externalVendorName', message: "Enter the outside vendor's name" }
    default:
      return null
  }
}
