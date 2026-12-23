import { z } from 'zod'
import { isDistrict, type District } from '../../../constants/districts'
// N's text rules, reused (no tasks file changes)
import { optionalText } from '../../tasks/schemas/formFields'
import type { VendorMe, VendorProfileUpdateRequest } from '../types/vendorMe'

// Same limits and rules as the backend VendorFieldRules / VendorProfileUpdateRequest
export const PROFILE_DESCRIPTION_MAX = 2000
const TEXT_MAX = 255
const PHONE_PATTERN = /^\+?[0-9]{9,15}$/
const HTTPS_LINK_PATTERN = /^https:\/\/\S+$/

const optionalLink = optionalText(TEXT_MAX).refine(
  (value) => value === null || HTTPS_LINK_PATTERN.test(value),
  'Use a link starting with https://',
)

export const vendorProfileSchema = z.object({
  description: optionalText(PROFILE_DESCRIPTION_MAX),
  phone: z
    .string()
    .trim()
    .min(1, 'Enter a phone number')
    .regex(PHONE_PATTERN, 'Use 9 to 15 digits, no spaces. It can start with +'),
  district: z
    .string()
    .refine(isDistrict, 'Choose a district from the list')
    .transform((value) => value as District),
  address: optionalText(TEXT_MAX),
  websiteUrl: optionalLink,
  facebookUrl: optionalLink,
  instagramUrl: optionalLink,
}) satisfies z.ZodType<VendorProfileUpdateRequest, unknown>

export type VendorProfileFormInput = z.input<typeof vendorProfileSchema>

export const toProfileFormInput = (me: VendorMe): VendorProfileFormInput => ({
  description: me.description ?? '',
  phone: me.phone ?? '',
  district: me.district,
  address: me.address ?? '',
  websiteUrl: me.websiteUrl ?? '',
  facebookUrl: me.facebookUrl ?? '',
  instagramUrl: me.instagramUrl ?? '',
})
