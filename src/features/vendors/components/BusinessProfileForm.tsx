import { useId, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import CharacterCount from '../../../components/form/CharacterCount'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import Select from '../../../components/form/Select'
import Textarea from '../../../components/form/Textarea'
import Button from '../../../components/ui/Button'
import { DISTRICTS } from '../../../constants/districts'
import { notify } from '../../../lib/notify'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { PACKAGE_ERROR_CODES } from '../constants/packageErrorCodes'
import { useUpdateVendorMe } from '../hooks/useUpdateVendorMe'
import {
  PROFILE_DESCRIPTION_MAX,
  toProfileFormInput,
  vendorProfileSchema,
  type VendorProfileFormInput,
} from '../schemas/vendorProfileSchema'
import type { VendorMe, VendorProfileUpdateRequest } from '../types/vendorMe'

// Form order, for the focus after server errors
const FIELDS = [
  'description',
  'phone',
  'district',
  'address',
  'websiteUrl',
  'facebookUrl',
  'instagramUrl',
] as const

const resolver = zodResolver(vendorProfileSchema)

// Render it only with a loaded profile: saving an empty form would clear it (LP)
export default function BusinessProfileForm({ me }: { me: VendorMe }) {
  const headingId = useId()
  const descriptionCountId = useId()
  const updateProfile = useUpdateVendorMe()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    setFocus,
    getFieldState,
    formState: { errors, isSubmitting },
  } = useForm<VendorProfileFormInput, unknown, VendorProfileUpdateRequest>({
    resolver,
    defaultValues: toProfileFormInput(me),
  })

  const descriptionText = useWatch({ control, name: 'description' })

  const onSubmit = async (values: VendorProfileUpdateRequest) => {
    setFormError(null)
    try {
      const saved = await updateProfile.mutateAsync(values)
      reset(toProfileFormInput(saved))
      notify.success('Business profile saved.')
    } catch (error) {
      if (getErrorCode(error) === PACKAGE_ERROR_CODES.VENDOR_NOT_APPROVED) {
        setFormError(
          "Your vendor account isn't approved right now, so your profile can't be changed. Contact us if you think this is a mistake.",
        )
      } else if (applyFieldErrors(error, setError, FIELDS)) {
        // The server's order can differ from the form's
        const firstWrong = FIELDS.find((name) => getFieldState(name).error)
        if (firstWrong) setFocus(firstWrong)
        return
      } else {
        setFormError(getErrorMessage(error, "Couldn't save your profile. Please try again."))
      }
    }
    // Save was disabled and lost the focus
    setFocus('description')
  }

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-6 rounded-card border border-line-subtle bg-surface p-4 sm:p-6"
    >
      <div className="flex flex-col gap-1">
        <h2 id={headingId} className="text-h3 text-fg">
          About and contact
        </h2>
        <p className="text-body text-fg-secondary">
          Couples see these on your public profile. Changes show straight away.
        </p>
      </div>

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
        {formError && <FormAlert>{formError}</FormAlert>}

        <FormField label="Description (optional)" error={errors.description?.message}>
          <Textarea
            rows={5}
            aria-describedby={descriptionCountId}
            {...register('description')}
          />
          <CharacterCount
            id={descriptionCountId}
            count={descriptionText.length}
            max={PROFILE_DESCRIPTION_MAX}
            subject="Your description"
          />
        </FormField>

        <div className="grid gap-5 lg:grid-cols-2">
          <FormField
            label="Phone"
            hint="e.g. +94771234567 or 0771234567, no spaces"
            error={errors.phone?.message}
          >
            <Input type="tel" autoComplete="tel" {...register('phone')} />
          </FormField>

          <FormField label="District" error={errors.district?.message}>
            <Select placeholder="Choose a district" options={DISTRICTS} {...register('district')} />
          </FormField>
        </div>

        <FormField
          label="Address (optional)"
          hint="If your public profile shows a map pin, it stays in the same place when you change the address. Contact us to move it."
          error={errors.address?.message}
        >
          <Input autoComplete="street-address" {...register('address')} />
        </FormField>

        <div className="grid gap-5 lg:grid-cols-2">
          <FormField
            label="Website (optional)"
            hint="Starts with https://"
            error={errors.websiteUrl?.message}
          >
            <Input type="url" inputMode="url" autoComplete="url" {...register('websiteUrl')} />
          </FormField>

          <FormField
            label="Facebook page (optional)"
            hint="Starts with https://"
            error={errors.facebookUrl?.message}
          >
            <Input type="url" inputMode="url" autoComplete="off" {...register('facebookUrl')} />
          </FormField>

          <FormField
            label="Instagram (optional)"
            hint="Starts with https://"
            error={errors.instagramUrl?.message}
          >
            <Input type="url" inputMode="url" autoComplete="off" {...register('instagramUrl')} />
          </FormField>
        </div>

        <Button type="submit" isLoading={isSubmitting} className="self-start">
          Save profile
        </Button>
      </form>
    </section>
  )
}
