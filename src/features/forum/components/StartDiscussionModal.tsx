import { useEffect, useId, useState } from 'react'
import { useNavigate } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { MessageSquarePlus } from 'lucide-react'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import Select from '../../../components/form/Select'
import Textarea from '../../../components/form/Textarea'
import Button from '../../../components/ui/Button'
import Modal from '../../../components/ui/Modal'
import { useAreaRoutes } from '../../../hooks/useAreaRoutes'
import { notify } from '../../../lib/notify'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { forumCategoryLabel } from '../constants/forumCategories'
import { POSTABLE_CATEGORIES } from '../constants/forumPermissions'
import { useCreateForumPost } from '../hooks/useCreateForumPost'
import {
  forumPostSchema,
  type ForumPostFormInput,
  type ForumPostFormValues,
} from '../schemas/forumSchemas'

// In form order, for the focus
const FIELDS = ['category', 'title', 'body'] as const

// Vendor reviews isn't offered yet (the backend rejects it too)
const CATEGORY_OPTIONS = POSTABLE_CATEGORIES.map((code) => ({
  value: code,
  label: forumCategoryLabel(code),
}))

type StartDiscussionModalProps = {
  onClose: () => void
}

// Render it only while open, so every opening starts fresh
export default function StartDiscussionModal({ onClose }: StartDiscussionModalProps) {
  const formId = useId()
  const navigate = useNavigate()
  const links = useAreaRoutes()
  const createPost = useCreateForumPost()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    getFieldState,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<ForumPostFormInput, unknown, ForumPostFormValues>({
    resolver: zodResolver(forumPostSchema),
    defaultValues: { category: '', title: '', body: '' },
  })

  // The button loses focus while it's disabled, so go back to the first field
  useEffect(() => {
    if (formError) setFocus('category')
  }, [formError, setFocus])

  const onSubmit = async (values: ForumPostFormValues) => {
    setFormError(null)
    try {
      const post = await createPost.mutateAsync(values)
      onClose()
      notify.success('Your discussion is live')
      navigate(links.forumThread(post.id))
    } catch (error) {
      if (applyFieldErrors(error, setError, FIELDS)) {
        const firstWrong = FIELDS.find((name) => getFieldState(name).error)
        if (firstWrong) setFocus(firstWrong)
      } else {
        // Errors stay in the modal: toasts are inert behind it
        setFormError(getErrorMessage(error, "Couldn't post your discussion. Please try again."))
      }
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      icon={MessageSquarePlus}
      title="Start a discussion"
      description="Ask a question or share something with couples and vendors."
      size="lg"
      dismissible={!isSubmitting}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form={formId} isLoading={isSubmitting}>
            Post discussion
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

        <FormField
          label="Category"
          hint="Vendor reviews open once advance payments are available."
          error={errors.category?.message}
        >
          <Select
            data-autofocus
            placeholder="Choose a category"
            options={CATEGORY_OPTIONS}
            {...register('category')}
          />
        </FormField>

        <FormField label="Title" hint="5 to 150 characters." error={errors.title?.message}>
          <Input autoComplete="off" maxLength={150} {...register('title')} />
        </FormField>

        <FormField label="Details" hint="10 to 5000 characters." error={errors.body?.message}>
          <Textarea rows={6} maxLength={5000} {...register('body')} />
        </FormField>
      </form>
    </Modal>
  )
}
