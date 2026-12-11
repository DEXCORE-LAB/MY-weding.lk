import { z } from 'zod'
import { isDistrict } from '../../../constants/districts'

// Rules match the backend VendorApplicationRequest + proof checks (SMW-96)

// Same limit as the backend (10 MB per file)
export const MAX_PROOF_MB = 10
export const MAX_PROOF_BYTES = MAX_PROOF_MB * 1024 * 1024
export const MAX_DESCRIPTION_LENGTH = 2000

// Some browsers give no type for a PDF, so the name counts too; the backend checks the content
function looksLikePdf(file: File) {
  return file.type === 'application/pdf' || /\.pdf$/i.test(file.name)
}

const fields = z.object({
  businessName: z
    .string()
    .trim()
    .min(1, 'Enter your business name')
    .max(120, 'Use 120 characters or fewer'),
  // Spaces and dashes are removed, so "077 123 4567" works
  phone: z
    .string()
    .transform((value) => value.replace(/[\s-]/g, ''))
    // One check, so an empty phone shows one message (abort would skip the proof rule)
    .refine((value) => /^\+?[0-9]{9,15}$/.test(value), {
      error: (issue) =>
        issue.input === ''
          ? 'Enter your business phone'
          : 'Enter 9–15 digits, optionally starting with +',
    }),
  // Code from GET /categories; the backend says if it's unknown
  category: z.string().min(1, 'Choose a category'),
  // The Select gives a string; this turns it into a District
  district: z.string().transform((value, ctx) => {
    if (isDistrict(value)) return value
    ctx.issues.push({ code: 'custom', input: value, message: 'Choose a district' })
    return z.NEVER
  }),
  description: z
    .string()
    .trim()
    .max(MAX_DESCRIPTION_LENGTH, `Use ${MAX_DESCRIPTION_LENGTH} characters or fewer`),
  // Optional; empty means no link
  socialLink: z
    .string()
    .trim()
    .max(500, 'Use 500 characters or fewer')
    .refine((value) => value === '' || /^https:\/\/\S+$/.test(value), {
      error: 'Enter a link starting with https://',
    }),
  // null = no file chosen
  proof: z
    .instanceof(File)
    .refine(looksLikePdf, { error: 'Choose a PDF file' })
    .refine((file) => file.size > 0, { error: 'This PDF is empty. Choose another file' })
    .refine((file) => file.size <= MAX_PROOF_BYTES, {
      error: `Choose a PDF up to ${MAX_PROOF_MB} MB`,
    })
    .nullable(),
})

export const vendorApplicationSchema = fields.refine(
  (data) => data.proof !== null || data.socialLink !== '',
  {
    path: ['proof'],
    error: 'Add a PDF document or a social media link',
    // Still check while other fields have errors, but not when the PDF or link itself is wrong
    when: (payload) =>
      fields.pick({ proof: true, socialLink: true }).safeParse(payload.value).success,
  },
)

export type VendorApplicationFormInput = z.input<typeof vendorApplicationSchema>
export type VendorApplicationFormValues = z.output<typeof vendorApplicationSchema>
