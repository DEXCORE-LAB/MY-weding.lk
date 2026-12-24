// ErrorResponse.code values from the backend tasks and budget API (TaskErrorCodes, SMW-107)
export const TASK_ERROR_CODES = {
  // delete task, 400: it has an active vendor package
  TASK_DELETE_NOT_ALLOWED: 'TASK_DELETE_NOT_ALLOWED',
  // edit task, 400: vendor category can't change while it has an active package
  TASK_CATEGORY_LOCKED: 'TASK_CATEGORY_LOCKED',
  // add / edit task, 400: not an active vendor category
  UNKNOWN_VENDOR_CATEGORY: 'UNKNOWN_VENDOR_CATEGORY',
  // change status, 400: move not allowed. Show STATUS_CHANGED_ELSEWHERE, not the message
  TASK_STATUS_CHANGE_NOT_ALLOWED: 'TASK_STATUS_CHANGE_NOT_ALLOWED',
  // change status, 400: EXTERNAL_VENDOR without a name
  EXTERNAL_VENDOR_NAME_REQUIRED: 'EXTERNAL_VENDOR_NAME_REQUIRED',
  // change status, 400: outside vendor fields sent with another status
  EXTERNAL_VENDOR_FIELDS_NOT_ALLOWED: 'EXTERNAL_VENDOR_FIELDS_NOT_ALLOWED',
  // add / edit category, 409: same name as another category (case and accents ignored)
  BUDGET_CATEGORY_NAME_TAKEN: 'BUDGET_CATEGORY_NAME_TAKEN',
  // delete category, 400: it still has expenses
  CATEGORY_HAS_EXPENSES: 'CATEGORY_HAS_EXPENSES',
  // save wedding details, 409: the date can't be cleared with open booking requests (SMW-133)
  WEDDING_DATE_HAS_OPEN_REQUESTS: 'WEDDING_DATE_HAS_OPEN_REQUESTS',
} as const

// Our own text for TASK_STATUS_CHANGE_NOT_ALLOWED: the server's can hold raw status names (LP)
export const STATUS_CHANGED_ELSEWHERE =
  "This task was changed somewhere else. Here's its current status."

export type TaskErrorCode = (typeof TASK_ERROR_CODES)[keyof typeof TASK_ERROR_CODES]
