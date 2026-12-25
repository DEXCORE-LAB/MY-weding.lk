import { useEffect, useId, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { EyeOff } from 'lucide-react'
import CharacterCount from '../../../components/form/CharacterCount'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Textarea from '../../../components/form/Textarea'
import Button from '../../../components/ui/Button'
import Modal from '../../../components/ui/Modal'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import {
  hidePostSchema,
  MAX_HIDE_REASON_LENGTH,
  type HidePostFormValues,
} from '../schemas/forumSchemas'

type HidePostModalProps = {
  // If it rejects, the modal stays open and shows the error
  onHide: (values: HidePostFormValues) => Promise<unknown>
  onClose: () => void
}

// Render it only while open, so the reason always starts empty
export default function HidePostModal({ onHide, onClose }: HidePostModalProps) {
  const formId = useId()
  const countId = useId()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    control,
    formState: { errors, isSubmitting },
  } = useForm<HidePostFormValues>({
    resolver: zodResolver(hidePostSchema),
    defaultValues: { reason: '' },
  })
  const reasonLength = useWatch({ control, name: 'reason' }).trim().length

  // The button loses focus while it's disabled
  useEffect(() => {
    if (formError) setFocus('reason')
  }, [formError, setFocus])

  const onSubmit = async (values: HidePostFormValues) => {
    setFormError(null)
    try {
      await onHide(values)
    } catch (error) {
      if (!applyFieldErrors(error, setError, ['reason'])) {
        setFormError(getErrorMessage(error, "Couldn't hide this post. Please try again."))
      }
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      icon={EyeOff}
      title="Hide this post?"
      description="Only the author will still see it, marked as hidden. You can show it again later."
      dismissible={!isSubmitting}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form={formId} isLoading={isSubmitting}>
            Hide post
          </Button>
        </>
      }
    >
      <form
        id={formId}
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4 pb-2"
      >
        {formError && <FormAlert>{formError}</FormAlert>}
        <FormField
          label="Reason"
          hint="Only admins see this."
          error={errors.reason?.message}
        >
          <Textarea
            rows={3}
            data-autofocus
            placeholder="e.g. Advertising"
            aria-describedby={countId}
            {...register('reason')}
          />
          <CharacterCount
            id={countId}
            count={reasonLength}
            max={MAX_HIDE_REASON_LENGTH}
            subject="Your reason"
          />
        </FormField>
      </form>
    </Modal>
  )
}
