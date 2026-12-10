// One invalid input field, e.g. { field: 'email', message: 'must not be blank' }
export type FieldError = {
  field: string
  message: string
}

// Error body from the backend; fieldErrors only comes with validation errors
export type ErrorResponse = {
  timestamp: string
  status: number
  error: string
  message: string
  path: string
  fieldErrors?: FieldError[]
  // Machine-readable reason, e.g. VERIFICATION_CODE_LOCKED. Check this, never the message text
  code?: string
}
