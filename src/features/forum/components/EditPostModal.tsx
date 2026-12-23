import { useEffect, useId, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Pencil } from 'lucide-react'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import Textarea from '../../../components/form/Textarea'
import Button from '../../../components/ui/Button'
import Modal from '../../../components/ui/Modal'
import { notify } from '../../../lib/notify'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { forumCategoryLabel } from '../constants/forumCategories'
import { useUpdateForumPost } from '../hooks/useUpdateForumPost'
import { forumPostEditSchema, type ForumPostEditFormValues } from '../schemas/forumSchemas'
import type { ForumPostDetail } from '../types/forum'

// In form order, for the focus
const FIELDS = ['title', 'body'] as const

type EditPostModalProps = {
  post: ForumPostDetail
  onClose: () => void
  // Already deleted, e.g. in another tab
  onPostGone: () => void
}

// Render it only while open, so every opening starts with the current text
export default function EditPostModal({ post, onClose, onPostGone }: EditPostModalProps) {
  const formId = useId()
  const updatePost = useUpdateForumPost(post.id)
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    getFieldState,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<ForumPostEditFormValues>({
    resolver: zodResolver(forumPostEditSchema),
    defaultValues: { title: post.title, body: post.body },
  })

  // The button loses focus while it's disabled, so go back to the first field
  useEffect(() => {
    if (formError) setFocus('title')
  }, [formError, setFocus])

  const onSubmit = async (values: ForumPostEditFormValues) => {
    setFormError(null)
    try {
      await updatePost.mutateAsync(values)
      onClose()
      notify.success('Post updated')
    } catch (error) {
      if (getErrorStatus(error) === 404) {
        onPostGone()
      } else if (applyFieldErrors(error, setError, FIELDS)) {
        const firstWrong = FIELDS.find((name) => getFieldState(name).error)
        if (firstWrong) setFocus(firstWrong)
      } else {
        // Errors stay in the modal: toasts are inert behind it
        setFormError(getErrorMessage(error, "Couldn't save your changes. Please try again."))
      }
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      icon={Pencil}
      title="Edit your post"
      size="lg"
      dismissible={!isSubmitting}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form={formId} isLoading={isSubmitting}>
            Save changes
          </Button>
        </>
      }
    >
      <form
        id={formId}
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-5 pb-2"
      >
        {formError && <FormAlert>{formError}</FormAlert>}

        <FormField label="Category" hint="The category can't be changed.">
          <Input value={forumCategoryLabel(post.category)} disabled />
        </FormField>

        <FormField label="Title" hint="5 to 150 characters." error={errors.title?.message}>
          <Input data-autofocus autoComplete="off" maxLength={150} {...register('title')} />
        </FormField>

        <FormField label="Details" hint="10 to 5000 characters." error={errors.body?.message}>
          <Textarea rows={6} maxLength={5000} {...register('body')} />
        </FormField>
      </form>
    </Modal>
  )
}
