import { z } from 'zod'
import { RSVP_ANSWERS } from '../utils/rsvpStatusLabels'

// Rules match RsvpSubmitRequest; the message is trimmed first, like the backend

export const RSVP_MESSAGE_MAX = 500

export const rsvpSchema = z.object({
  // Same order as the invitation's guests; guestId is added back on submit
  answers: z.array(
    z.object({
      // '' while nothing is chosen (the Select's empty option)
      rsvpStatus: z.string().pipe(z.enum(RSVP_ANSWERS, 'Please choose an answer')),
    }),
  ),
  message: z
    .string()
    .trim()
    .max(RSVP_MESSAGE_MAX, `Please use ${RSVP_MESSAGE_MAX} characters or fewer`),
})

// Input: rsvpStatus is any string ('' at first); output: a valid RsvpAnswer
export type RsvpFormInput = z.input<typeof rsvpSchema>
export type RsvpFormValues = z.output<typeof rsvpSchema>
