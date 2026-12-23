import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Textarea from '../../../components/form/Textarea'
import Button from '../../../components/ui/Button'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { forumReplySchema, type ForumReplyFormValues } from '../schemas/forumSchemas'

type EditCommentFormProps = {
  body: string
  // If it rejects, the form stays open and shows the error
  onSave: (values: ForumReplyFormValues) => Promise<unknown>
  onCancel: () => void
}

// Replaces the reply's text while editing
export default function EditCommentForm({ body, onSave, onCancel }: EditCommentFormProps) {
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<ForumReplyFormValues>({
    resolver: zodResolver(forumReplySchema),
    defaultValues: { body },
  })

  // On opening, and after an error (the disabled button lost the focus)
  useEffect(() => {
    setFocus('body')
  }, [formError, setFocus])

  const onSubmit = async (values: ForumReplyFormValues) => {
    setFormError(null)
    try {
      await onSave(values)
    } catch (error) {
      if (!applyFieldErrors(error, setError, ['body'])) {
        setFormError(getErrorMessage(error, "Couldn't save your reply. Please try again."))
      }
    }
  }

  return (
    <form noValidate className="flex flex-col gap-3" onSubmit={handleSubmit(onSubmit)}>
      {formError && <FormAlert>{formError}</FormAlert>}
      <FormField label="Edit your reply" hint="Up to 2000 characters." error={errors.body?.message}>
        <Textarea rows={4} maxLength={2000} {...register('body')} />
      </FormField>
      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          Save
        </Button>
      </div>
    </form>
  )
}
