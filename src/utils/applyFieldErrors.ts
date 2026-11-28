import axios from 'axios'
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import type { ErrorResponse } from '../types/api'

// Puts the backend's fieldErrors under the matching inputs.
// Returns true if at least one was shown; unknown fields are ignored
export function applyFieldErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
) {
  if (!axios.isAxiosError(error)) return false

  const data = error.response?.data as Partial<ErrorResponse> | undefined
  if (!Array.isArray(data?.fieldErrors)) return false

  let shown = 0
  for (const { field, message } of data.fieldErrors) {
    const name = fields.find((f) => f === field)
    if (!name) continue
    // Backend messages start lower case ("must not be blank")
    const text = message.charAt(0).toUpperCase() + message.slice(1)
    setError(name, { type: 'server', message: text }, { shouldFocus: shown === 0 })
    shown++
  }
  return shown > 0
}
