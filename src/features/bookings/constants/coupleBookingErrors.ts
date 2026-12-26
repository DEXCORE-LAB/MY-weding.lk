import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getErrorStatus } from '../../../utils/getErrorStatus'

// ErrorResponse.code values of POST /couple/bookings
const REQUEST_ERRORS: Record<string, string> = {
  PACKAGE_ALREADY_ON_TASK: 'You already have an open request for this package.',
  PACKAGE_NOT_AVAILABLE: "This package isn't available any more.",
  PACKAGE_CATEGORY_MISMATCH: 'This task needs a different kind of vendor. Choose another task.',
  TASK_PACKAGE_CHANGE_NOT_ALLOWED:
    "This task can't take a new request now. If it has an open request, cancel it first, or choose another task.",
}

export function getRequestErrorText(error: unknown) {
  const text = REQUEST_ERRORS[getErrorCode(error) ?? '']
  if (text) return text
  // The task or the package; the 404 has no code
  if (getErrorStatus(error) === 404) return 'This task or package no longer exists.'
  return getErrorMessage(error)
}

// These need the profile page, not another try
export function getWeddingDateProblem(error: unknown) {
  switch (getErrorCode(error)) {
    case 'WEDDING_DATE_REQUIRED':
      return 'required'
    case 'WEDDING_DATE_PASSED':
      return 'passed'
    default:
      return null
  }
}
