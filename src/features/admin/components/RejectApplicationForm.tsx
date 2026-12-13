import { useEffect, useId, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { X } from 'lucide-react'
import Button from '../../../components/ui/Button'
import CharacterCount from '../../../components/form/CharacterCount'
import Checkbox from '../../../components/form/Checkbox'
import FormAlert from '../../../components/form/FormAlert'
import FormError from '../../../components/form/FormError'
import FormField from '../../../components/form/FormField'
import Textarea from '../../../components/form/Textarea'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import {
  MAX_REJECTION_NOTE_LENGTH,
  REJECTION_REASONS,
} from '../constants/vendorApplications'
import { getReviewProblem, type ReviewProblem } from '../hooks/useReviewApplication'
import {
  rejectApplicationSchema,
  type RejectApplicationFormInput,
  type RejectApplicationFormValues,
} from '../schemas/rejectApplicationSchema'
import type { RejectApplicationRequest } from '../types/vendorApplication'

type RejectApplicationFormProps = {
  reject: (body: RejectApplicationRequest) => Promise<unknown>
  onRejected: () => void
  onProblem: (problem: ReviewProblem) => void
  onCancel: () => void
}

// Reasons + optional note; OTHER needs a note (same rules as the backend)
export default function RejectApplicationForm({
  reject,
  onRejected,
  onProblem,
  onCancel,
}: RejectApplicationFormProps) {
  const ids = useId()
  const reasonsErrorId = `${ids}-reasons-error`
  const countId = `${ids}-note-count`
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    control,
    formState: { errors, isSubmitting },
  } = useForm<RejectApplicationFormInput, unknown, RejectApplicationFormValues>({
    resolver: zodResolver(rejectApplicationSchema),
    defaultValues: { reasons: [], note: '' },
  })

  // The Reject button that opened this is gone, so start on the first reason
  useEffect(() => {
    setFocus('reasons')
  }, [setFocus])

  const reasons = useWatch({ control, name: 'reasons' })
  const noteLength = useWatch({ control, name: 'note' }).trim().length
  const noteRequired = reasons.includes('OTHER')

  const onSubmit = async (values: RejectApplicationFormValues) => {
    setFormError(null)
    try {
      await reject({
        reasons: values.reasons,
        ...(values.note && { note: values.note }),
      })
    } catch (error) {
      const problem = getReviewProblem(error)
      if (problem) {
        onProblem(problem)
        return
      }
      if (applyFieldErrors(error, setError, ['reasons', 'note'])) return
      setFormError(getErrorMessage(error))
      return
    }
    onRejected()
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      {formError && <FormAlert>{formError}</FormAlert>}

      <fieldset
        aria-describedby={errors.reasons ? reasonsErrorId : undefined}
        className="flex flex-col gap-3"
      >
        <legend className="mb-1 text-body font-semibold text-fg">Reasons</legend>
        <FormError id={reasonsErrorId}>{errors.reasons?.message}</FormError>
        {REJECTION_REASONS.map(({ value, label }) => (
          <Checkbox
            key={value}
            label={label}
            value={value}
            disabled={isSubmitting}
            aria-invalid={errors.reasons ? true : undefined}
            {...register('reasons')}
          />
        ))}
      </fieldset>

      <FormField
        label={noteRequired ? 'Note to the vendor' : 'Note to the vendor (optional)'}
        hint={
          noteRequired
            ? 'Explain "Other". The vendor sees this in their email.'
            : 'The vendor sees this in their email.'
        }
        error={errors.note?.message}
      >
        <Textarea
          rows={4}
          disabled={isSubmitting}
          aria-describedby={countId}
          {...register('note')}
        />
        <CharacterCount
          id={countId}
          count={noteLength}
          max={MAX_REJECTION_NOTE_LENGTH}
          subject="Your note"
        />
      </FormField>

      <div className="flex flex-col gap-2 sm:flex-row-reverse">
        <Button type="submit" variant="danger" leftIcon={<X />} isLoading={isSubmitting}>
          Reject application
        </Button>
        <Button variant="secondary" disabled={isSubmitting} onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
