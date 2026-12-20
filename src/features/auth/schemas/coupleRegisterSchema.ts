import { z } from 'zod'
import { confirmPasswordSchema, newPasswordSchema } from './passwordSchema'
import { registerFields } from './registerSchema'

// Rules match the backend CoupleRegisterRequest (SMW-94)

// Backend: after removing spaces and hyphens, optional +94 or 0, then 7 and 8 more digits
const SL_MOBILE = /^(?:\+94|0)?(7[0-9]{8})$/

const nameSchema = (missing: string) =>
  z.string().trim().min(1, missing).max(60, 'Use 60 characters or fewer')

const fields = z.object({
  brideName: nameSchema("Enter the bride's name"),
  groomName: nameSchema("Enter the groom's name"),
  // The form shows +94 in front, so people type "77 123 4567"; "0771234567" or a pasted
  // "+94 77 123 4567" work too. Output is always +94 and 9 digits
  phone: z
    .string()
    .transform((value) => value.replace(/[\s-]/g, ''))
    .superRefine((value, ctx) => {
      if (value === '') ctx.addIssue({ code: 'custom', message: 'Enter your mobile number' })
      else if (!SL_MOBILE.test(value)) {
        ctx.addIssue({ code: 'custom', message: 'Enter a Sri Lankan mobile number, e.g. 77 123 4567' })
      }
    })
    .transform((value) => `+94${SL_MOBILE.exec(value)?.[1] ?? ''}`),
  // Same email rules as the other auth forms
  email: registerFields.shape.email,
  password: newPasswordSchema,
  confirmPassword: confirmPasswordSchema,
  acceptedTerms: z.boolean().refine((value) => value, {
    error: 'Tick the box to agree to the Terms and Privacy Policy',
  }),
})

export const coupleRegisterSchema = fields.refine(
  (data) => data.password === data.confirmPassword,
  {
    path: ['confirmPassword'],
    error: 'Passwords do not match',
    // Still check while other fields (e.g. phone) have errors
    when: (payload) =>
      fields.pick({ password: true, confirmPassword: true }).safeParse(payload.value).success,
  },
)

export type CoupleRegisterFormInput = z.input<typeof coupleRegisterSchema>
export type CoupleRegisterFormValues = z.output<typeof coupleRegisterSchema>
