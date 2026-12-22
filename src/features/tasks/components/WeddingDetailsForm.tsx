import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import Select from '../../../components/form/Select'
import Button from '../../../components/ui/Button'
import { DISTRICTS } from '../../../constants/districts'
import { notify } from '../../../lib/notify'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { useSaveWeddingDetails } from '../hooks/useSaveWeddingDetails'
import {
  weddingSchema,
  type WeddingFormInput,
  type WeddingFormValues,
} from '../schemas/weddingSchema'
import type { WeddingDetails } from '../types/wedding'
import { rejectHalfTypedDate } from '../utils/halfTypedDate'

const FIELDS = ['weddingDate', 'venueName', 'district'] as const

const resolver = rejectHalfTypedDate(zodResolver(weddingSchema), 'weddingDate')

const toFormInput = (details: WeddingDetails): WeddingFormInput => ({
  weddingDate: details.weddingDate ?? '',
  venueName: details.venueName ?? '',
  district: details.district ?? '',
})

// Render it only with loaded details: saving an empty form would clear them
export default function WeddingDetailsForm({ details }: { details: WeddingDetails }) {
  const saveWedding = useSaveWeddingDetails()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    setFocus,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<WeddingFormInput, unknown, WeddingFormValues>({
    resolver,
    defaultValues: toFormInput(details),
  })

  const onSubmit = async (values: WeddingFormValues) => {
    setFormError(null)
    try {
      const saved = await saveWedding.mutateAsync(values)
      reset(toFormInput(saved))
      notify.success('Wedding details saved')
    } catch (error) {
      if (applyFieldErrors(error, setError, FIELDS)) return
      setFormError(getErrorMessage(error))
    }
    // Save was disabled and lost the focus
    setFocus('weddingDate')
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      {formError && <FormAlert>{formError}</FormAlert>}

      <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
        <FormField
          label="Wedding date (optional)"
          hint="Leave it empty if you haven't decided yet."
          error={errors.weddingDate?.message}
        >
          <Input
            type="date"
            {...register('weddingDate', {
              // Clearing a half-typed date sends no change event
              onBlur: () => {
                if (errors.weddingDate) void trigger('weddingDate')
              },
            })}
          />
        </FormField>

        <FormField label="Venue name (optional)" error={errors.venueName?.message}>
          <Input autoComplete="off" placeholder="e.g. Lagoon View Ballroom" {...register('venueName')} />
        </FormField>

        <FormField label="District (optional)" error={errors.district?.message}>
          <Select placeholder="Not decided yet" options={DISTRICTS} {...register('district')} />
        </FormField>
      </div>

      <Button type="submit" isLoading={isSubmitting} className="self-start">
        Save wedding details
      </Button>
    </form>
  )
}
