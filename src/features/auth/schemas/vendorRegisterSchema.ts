import { z } from 'zod'
import { registerFields } from './registerSchema'

// Vendor step 1 (SMW-95): no phone here, step 2 asks for the business phone
const fields = registerFields.omit({ phone: true }).extend({
  acceptTerms: z.boolean().refine((value) => value, {
    error: 'Tick the box to agree to the Terms and Privacy Policy',
  }),
})

export const vendorRegisterSchema = fields.refine(
  (data) => data.password === data.confirmPassword,
  {
    path: ['confirmPassword'],
    error: 'Passwords do not match',
    // Still check while other fields (e.g. the terms box) have errors
    when: (payload) =>
      fields.pick({ password: true, confirmPassword: true }).safeParse(payload.value).success,
  },
)

export type VendorRegisterFormInput = z.input<typeof vendorRegisterSchema>
export type VendorRegisterFormValues = z.output<typeof vendorRegisterSchema>
