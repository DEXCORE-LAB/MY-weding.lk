import { useEffect, useId, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { X } from 'lucide-react'
import CharacterCount from '../../../components/form/CharacterCount'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Textarea from '../../../components/form/Textarea'
import Button from '../../../components/ui/Button'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { MAX_REJECT_REASON_LENGTH } from '../constants/galleryLimits'
import { isNoLongerWaiting } from '../hooks/useReviewSubmission'
import { rejectPostSchema, type RejectPostFormValues } from '../schemas/rejectPostSchema'
import type { RejectPostRequest } from '../types/adminGallery'

type RejectPostFormProps = {
  reject: (body: RejectPostRequest) => Promise<unknown>
  onRejected: () => void
  onNoLongerWaiting: () => void
  onCancel: () => void
}

export default function RejectPostForm({
  reject,
  onRejected,
  onNoLongerWaiting,
  onCancel,
}: RejectPostFormProps) {
  const countId = useId()
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    control,
    formState: { errors, isSubmitting },
  } = useForm<RejectPostFormValues>({
    resolver: zodResolver(rejectPostSchema),
    defaultValues: { reason: '' },
  })

  // The Reject button that opened this is gone
  useEffect(() => {
    setFocus('reason')
  }, [setFocus])

  const reasonLength = useWatch({ control, name: 'reason' }).trim().length

  const onSubmit = async (values: RejectPostFormValues) => {
    setFormError(null)
    try {
      await reject(values)
    } catch (error) {
      if (isNoLongerWaiting(error)) onNoLongerWaiting()
      else if (!applyFieldErrors(error, setError, ['reason'])) setFormError(getErrorMessage(error))
      return
    }
    onRejected()
  }

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      className="flex flex-col gap-5"
    >
      {formError && <FormAlert>{formError}</FormAlert>}
      <FormField
        label="Reason"
        hint="The couple sees this on their page. Tell them what to change."
        error={errors.reason?.message}
      >
        <Textarea
          rows={4}
          disabled={isSubmitting}
          aria-describedby={countId}
          {...register('reason')}
        />
        <CharacterCount
          id={countId}
          count={reasonLength}
          max={MAX_REJECT_REASON_LENGTH}
          subject="Your reason"
        />
      </FormField>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button type="submit" variant="danger" leftIcon={<X />} isLoading={isSubmitting}>
          Reject post
        </Button>
        <Button variant="secondary" disabled={isSubmitting} onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
