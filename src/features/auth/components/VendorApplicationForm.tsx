import { useId, useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { RotateCw } from 'lucide-react'
import { DISTRICTS } from '../../../constants/districts'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { cn } from '../../../utils/cn'
import Button from '../../../components/ui/Button'
import FileInput from '../../../components/form/FileInput'
import FormAlert from '../../../components/form/FormAlert'
import FormError from '../../../components/form/FormError'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import Select from '../../../components/form/Select'
import Textarea from '../../../components/form/Textarea'
// Shared with the vendor directory and Landing; cached for the whole visit
import { useCategories } from '../../vendors/hooks/useCategories'
import { submitVendorApplication } from '../api/authApi'
import { AUTH_ERROR_CODES } from '../constants/authErrorCodes'
import {
  MAX_DESCRIPTION_LENGTH,
  MAX_PROOF_MB,
  vendorApplicationSchema,
  type VendorApplicationFormInput,
  type VendorApplicationFormValues,
} from '../schemas/vendorApplicationSchema'
import { getVendorApplicationToken } from '../utils/vendorApplicationToken'

type VendorApplicationFormProps = {
  onSubmitted: () => void
  // The token ran out or was refused (401)
  onExpired: () => void
  // 409: this account already has an application or a vendor profile
  onNotAllowed: () => void
}

// Server field names, all of them form fields too
const SERVER_FIELDS = [
  'businessName',
  'phone',
  'category',
  'district',
  'description',
  'socialLink',
  'proof',
] as const

// Vendor sign-up step 2 form (SMW-97). The page decides which view to show
export default function VendorApplicationForm({
  onSubmitted,
  onExpired,
  onNotAllowed,
}: VendorApplicationFormProps) {
  const categories = useCategories()
  const [formError, setFormError] = useState<string | null>(null)
  const ids = useId()
  const descriptionHintId = `${ids}-description-hint`
  const counterId = `${ids}-counter`
  const proofIntroId = `${ids}-proof-intro`
  const proofErrorId = `${ids}-proof-error`

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<VendorApplicationFormInput, unknown, VendorApplicationFormValues>({
    resolver: zodResolver(vendorApplicationSchema),
    defaultValues: {
      businessName: '',
      phone: '',
      category: '',
      district: '',
      description: '',
      socialLink: '',
      proof: null,
    },
  })

  // Trimmed, like the schema, so spaces at the ends don't count
  const descriptionLength = useWatch({ control, name: 'description' }).trim().length
  const categoryOptions = (categories.data ?? []).map((c) => ({ value: c.code, label: c.name }))

  const onSubmit = async (values: VendorApplicationFormValues) => {
    setFormError(null)

    // Read again: it may have run out while they were typing
    const application = getVendorApplicationToken()
    if (!application) {
      onExpired()
      return
    }

    try {
      await submitVendorApplication(
        application.token,
        {
          businessName: values.businessName,
          phone: values.phone,
          category: values.category,
          district: values.district,
          // Optional fields are left out when empty
          ...(values.description && { description: values.description }),
          ...(values.socialLink && { socialLink: values.socialLink }),
        },
        values.proof ?? undefined,
      )
      onSubmitted()
    } catch (error) {
      const errorCode = getErrorCode(error)
      // Any 401 here is about the application token, never a login
      if (errorCode === AUTH_ERROR_CODES.APPLICATION_TOKEN_INVALID || getErrorStatus(error) === 401) {
        onExpired()
      } else if (errorCode === AUTH_ERROR_CODES.VENDOR_APPLICATION_NOT_ALLOWED) {
        onNotAllowed()
      } else if (errorCode === AUTH_ERROR_CODES.FILE_TOO_LARGE) {
        setError(
          'proof',
          { type: 'server', message: `Choose a PDF up to ${MAX_PROOF_MB} MB` },
          { shouldFocus: true },
        )
      } else if (!applyFieldErrors(error, setError, SERVER_FIELDS)) {
        setFormError(getErrorMessage(error))
      }
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
      {formError && <FormAlert>{formError}</FormAlert>}

      <FormField label="Business name" error={errors.businessName?.message}>
        <Input autoComplete="organization" {...register('businessName')} />
      </FormField>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <FormField
            label="Category"
            error={categories.isError ? "Couldn't load categories" : errors.category?.message}
          >
            <Select
              options={categoryOptions}
              placeholder={categories.isPending ? 'Loading…' : 'Choose a category'}
              disabled={!categories.isSuccess}
              {...register('category')}
            />
          </FormField>
          {categories.isError && (
            <Button
              variant="secondary"
              leftIcon={<RotateCw />}
              isLoading={categories.isFetching}
              onClick={() => categories.refetch()}
              className="self-start"
            >
              Retry
            </Button>
          )}
        </div>

        <FormField label="District" error={errors.district?.message}>
          <Select options={DISTRICTS} placeholder="Choose a district" {...register('district')} />
        </FormField>
      </div>

      <FormField label="Business phone" error={errors.phone?.message}>
        <Input
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          placeholder="077 123 4567"
          {...register('phone')}
        />
      </FormField>

      <FormField label="About your business (optional)" error={errors.description?.message}>
        <Textarea
          rows={4}
          aria-describedby={`${descriptionHintId} ${counterId}`}
          {...register('description')}
        />
        {/* Hint and counter on one row; not live, so typing isn't read out letter by letter */}
        <div className="flex justify-between gap-4 text-small">
          <p id={descriptionHintId} className="text-fg-secondary">
            What you offer, your style and the areas you cover.
          </p>
          <p
            id={counterId}
            className={cn(
              'shrink-0',
              descriptionLength > MAX_DESCRIPTION_LENGTH ? 'text-error' : 'text-fg-secondary',
            )}
          >
            {descriptionLength} / {MAX_DESCRIPTION_LENGTH}
          </p>
        </div>
      </FormField>

      <fieldset
        aria-describedby={cn(proofIntroId, errors.proof && proofErrorId)}
        className="flex flex-col gap-4"
      >
        <legend className="mb-1 text-h4 text-fg">Proof of your business</legend>
        <div className="flex flex-col gap-1.5">
          <p id={proofIntroId} className="text-body text-fg-secondary">
            Add at least one. Vendors who upload a business document (e.g. business registration)
            get a Verified badge.
          </p>
          <FormError id={proofErrorId}>{errors.proof?.message}</FormError>
        </div>

        <Controller
          control={control}
          name="proof"
          render={({ field }) => (
            <FormField label="Business document (PDF)" hint={`PDF, up to ${MAX_PROOF_MB} MB.`}>
              <FileInput
                ref={field.ref}
                name={field.name}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                accept="application/pdf,.pdf"
                buttonLabel="Choose PDF"
                changeLabel="Choose another PDF"
                // The proof error sits above, under the section intro
                aria-invalid={errors.proof ? true : undefined}
                aria-describedby={errors.proof ? proofErrorId : undefined}
              />
            </FormField>
          )}
        />

        <div className="flex items-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 bg-line-default" />
          <span className="text-small text-fg-secondary">or</span>
          <span className="h-px flex-1 bg-line-default" />
        </div>

        <FormField
          label="Social media link"
          hint="Your Facebook or Instagram page, or your website."
          error={errors.socialLink?.message}
        >
          <Input
            type="url"
            inputMode="url"
            placeholder="https://facebook.com/yourbusiness"
            {...register('socialLink')}
          />
        </FormField>
      </fieldset>

      <Button type="submit" variant="gradient" fullWidth isLoading={isSubmitting}>
        Submit application
      </Button>
    </form>
  )
}
