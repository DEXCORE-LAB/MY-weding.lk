import { useState } from 'react'
import { useLocation } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { LogIn } from 'lucide-react'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Textarea from '../../../components/form/Textarea'
import Button from '../../../components/ui/Button'
import ButtonLink from '../../../components/ui/ButtonLink'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import { notify } from '../../../lib/notify'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { canPostInForum } from '../constants/forumPermissions'
import { useCreateForumComment } from '../hooks/useCreateForumComment'
import { forumReplySchema, type ForumReplyFormValues } from '../schemas/forumSchemas'

const boxClasses = 'rounded-card border border-line-subtle bg-surface p-4 sm:p-6'

type ForumReplyBoxProps = {
  postId: string
  // The post was deleted before the reply was sent
  onPostGone: () => void
}

// Logged out -> login and back to this thread; admins see nothing
export default function ForumReplyBox({ postId, onPostGone }: ForumReplyBoxProps) {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    return (
      <div
        className={`${boxClasses} flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between`}
      >
        <p className="text-body text-fg-secondary">Want to join the discussion?</p>
        <ButtonLink
          to={ROUTES.loginWithRedirect(location.pathname + location.search)}
          leftIcon={<LogIn aria-hidden="true" />}
        >
          Log in to reply
        </ButtonLink>
      </div>
    )
  }

  if (!canPostInForum(user.role)) return null

  return <ReplyForm postId={postId} onPostGone={onPostGone} />
}

function ReplyForm({ postId, onPostGone }: ForumReplyBoxProps) {
  const createComment = useCreateForumComment(postId)
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ForumReplyFormValues>({
    resolver: zodResolver(forumReplySchema),
    defaultValues: { body: '' },
  })

  const onSubmit = async (values: ForumReplyFormValues) => {
    setFormError(null)
    try {
      await createComment.mutateAsync(values)
      reset()
      notify.success('Reply posted')
    } catch (error) {
      if (getErrorStatus(error) === 404) {
        onPostGone()
      } else if (!applyFieldErrors(error, setError, ['body'])) {
        setFormError(getErrorMessage(error, "Couldn't post your reply. Please try again."))
      }
    }
  }

  return (
    <form
      noValidate
      className={`${boxClasses} flex flex-col gap-3`}
      onSubmit={handleSubmit(onSubmit)}
    >
      {formError && <FormAlert>{formError}</FormAlert>}
      <FormField label="Your reply" hint="Up to 2000 characters." error={errors.body?.message}>
        <Textarea rows={4} maxLength={2000} placeholder="Write a reply…" {...register('body')} />
      </FormField>
      <Button type="submit" className="self-end" isLoading={isSubmitting}>
        Post reply
      </Button>
    </form>
  )
}
