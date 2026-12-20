import axios from 'axios'
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import type { ErrorResponse } from '../types/api'

// Backend messages start lower case ("must not be blank")
const capitalise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

// "Must not be blank" + "Size must be…" → "Must not be blank. Size must be…"
function joinMessages(messages: string[]) {
  return messages.reduce((joined, next) => {
    if (!joined) return next
    return /[.!?]$/.test(joined) ? `${joined} ${next}` : `${joined}. ${next}`
  }, '')
}

// Puts the backend's fieldErrors under the matching inputs.
// A field can appear more than once (SMW-94): its messages are joined, duplicates dropped.
// Focus goes to the first known field in the server's order; forms that want their own
// order call setFocus afterwards (see GuestModal).
// Returns true if at least one was shown; unknown fields are ignored
export function applyFieldErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
) {
  if (!axios.isAxiosError(error)) return false

  const data = error.response?.data as Partial<ErrorResponse> | undefined
  if (!Array.isArray(data?.fieldErrors)) return false

  // Map keeps the order each field first appears in
  const grouped = new Map<Path<T>, string[]>()
  for (const { field, message } of data.fieldErrors) {
    const name = fields.find((f) => f === field)
    if (!name) continue
    const text = capitalise(message)
    const messages = grouped.get(name) ?? []
    if (!messages.includes(text)) messages.push(text)
    grouped.set(name, messages)
  }

  let shown = 0
  for (const [name, messages] of grouped) {
    setError(name, { type: 'server', message: joinMessages(messages) }, { shouldFocus: shown === 0 })
    shown++
  }
  return shown > 0
}
