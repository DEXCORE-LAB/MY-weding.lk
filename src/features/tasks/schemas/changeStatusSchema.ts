import { z } from 'zod'
import { externalVendorSchema } from './externalVendorSchema'

// "Change status" dialog. status = the chosen option's target; the backend checks the move.
// The vendor fields are only checked when the chosen option shows them
export function getChangeStatusSchema(showsVendorFields: (status: string) => boolean) {
  return z
    .object({
      status: z.string().min(1, 'Choose what you want to do'),
      externalVendorName: z.string(),
      externalVendorContact: z.string(),
      externalPrice: z.string(),
    })
    .superRefine((values, ctx) => {
      if (!showsVendorFields(values.status)) return
      const outside = externalVendorSchema.safeParse(values)
      if (outside.success) return
      for (const issue of outside.error.issues) {
        ctx.addIssue({ code: 'custom', path: issue.path, message: issue.message })
      }
    })
}

export type ChangeStatusFormValues = z.infer<ReturnType<typeof getChangeStatusSchema>>
