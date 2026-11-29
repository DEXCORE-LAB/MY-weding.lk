import { z } from 'zod'

// Rules match the backend ContactMessageRequest; every value is trimmed first, like the backend

export const MESSAGE_MIN = 10
export const MESSAGE_MAX = 2000

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Please enter your name')
    .max(100, 'Please use 100 characters or fewer'),
  email: z
    .string()
    .trim()
    .min(1, 'Please enter your email')
    .max(255, 'Please use 255 characters or fewer')
    .pipe(z.email('Please enter a valid email address')),
  // Goes into an email header on the backend, so no line breaks
  subject: z
    .string()
    .trim()
    .min(1, 'Please enter a subject')
    .max(150, 'Please use 150 characters or fewer')
    .regex(/^[^\r\n]*$/, 'Please keep the subject on one line'),
  message: z
    .string()
    .trim()
    .min(MESSAGE_MIN, `Please write at least ${MESSAGE_MIN} characters`)
    .max(MESSAGE_MAX, `Please use ${MESSAGE_MAX} characters or fewer`),
})

// Input and output are both plain strings (output is trimmed)
export type ContactFormValues = z.infer<typeof contactSchema>
