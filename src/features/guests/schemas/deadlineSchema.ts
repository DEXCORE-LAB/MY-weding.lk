import { z } from 'zod'
import { isRealDate } from './formFields'

// Today as yyyy-mm-dd in Sri Lanka: the backend closes links at the end of the day, Asia/Colombo
export function todayInColombo() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Colombo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  return `${part('year')}-${part('month')}-${part('day')}`
}

// yyyy-mm-dd from <input type="date">; empty = no deadline (null). Today is allowed, like the backend
export const deadlineSchema = z.object({
  deadline: z
    .string()
    .refine((value) => value === '' || isRealDate(value), 'Enter a valid date')
    // yyyy-mm-dd compares fine as text
    .refine((value) => value === '' || value >= todayInColombo(), 'Choose today or a later date')
    .transform((value) => (value === '' ? null : value)),
})

export type DeadlineFormInput = z.input<typeof deadlineSchema>
export type DeadlineFormValues = z.output<typeof deadlineSchema>
