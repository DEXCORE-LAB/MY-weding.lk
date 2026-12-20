import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, KeyRound } from 'lucide-react'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import { notify } from '../../../lib/notify'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import Button from '../../../components/ui/Button'
import ButtonLink from '../../../components/ui/ButtonLink'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import PasswordInput from '../../../components/form/PasswordInput'
import AuthCard from '../components/AuthCard'
import RateLimitAlert from '../components/RateLimitAlert'
import { useRateLimit } from '../hooks/useRateLimit'
import { authLinkClasses } from '../components/authLinkClasses'
import { resetPassword } from '../api/authApi'
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from '../schemas/resetPasswordSchema'

// Same text as the backend; also used for a missing or too-long token
const INVALID_LINK = 'This reset link is invalid or has expired.'

// SMW-50. Opened from the email link: /reset-password?token=...
export default function ResetPasswordPage() {
  const token = useSearchParams()[0].get('token')?.trim() ?? ''
  const { status, logout } = useAuth()
  const navigate = useNavigate()
  // Remember which token failed, so opening a newer link in this tab shows the form again
  const [rejectedToken, setRejectedToken] = useState<string | null>(null)
  const linkInvalid = token === '' || token === rejectedToken
  const [formError, setFormError] = useState<string | null>(null)
  const invalidRef = useRef<HTMLDivElement>(null)
  // 429 RATE_LIMIT_EXCEEDED (SMW-106). The token isn't checked then, so it still works later
  const rateLimit = useRateLimit()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: '', confirmPassword: '' },
  })

  // After a failed submit the form disappears, so move focus to the message
  useEffect(() => {
    if (rejectedToken) invalidRef.current?.focus()
  }, [rejectedToken])

  const onSubmit = async ({ newPassword }: ResetPasswordFormValues) => {
    if (rateLimit.isBlocked) return
    setFormError(null)
    rateLimit.clear()
    try {
      await resetPassword({ token, newPassword })
    } catch (error) {
      if (rateLimit.handleError(error)) return
      // Weak password: the link still works, so stay on the form
      if (applyFieldErrors(error, setError, ['newPassword'])) return
      // Any other 400 means the token is bad, used or expired
      if (getErrorStatus(error) === 400) setRejectedToken(token)
      else setFormError(getErrorMessage(error))
      return
    }

    // The backend ended every session, but this tab still holds an access token
    if (status === 'authenticated') await logout()
    notify.success('Password changed. Log in with your new password.')
    navigate(ROUTES.LOGIN, { replace: true })
  }

  const footer = (
    <Link to={ROUTES.LOGIN} className={`inline-flex items-center gap-1.5 ${authLinkClasses}`}>
      <ArrowLeft className="size-4" aria-hidden="true" />
      Back to log in
    </Link>
  )

  if (linkInvalid) {
    return (
      <AuthCard
        icon={KeyRound}
        title="This link can't be used"
        description="Reset links work once and expire after a short time."
        footer={footer}
      >
        <div ref={invalidRef} tabIndex={-1} className="flex flex-col gap-5 outline-none">
          <FormAlert>{INVALID_LINK}</FormAlert>
          <ButtonLink to={ROUTES.FORGOT_PASSWORD} variant="gradient" fullWidth>
            Request a new link
          </ButtonLink>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      icon={KeyRound}
      title="Choose a new password"
      description="This also logs you out on every device."
      footer={footer}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        {formError && <FormAlert>{formError}</FormAlert>}

        <FormField
          label="New password"
          hint="8–72 characters, with at least one letter and one number."
          error={errors.newPassword?.message}
        >
          <PasswordInput autoComplete="new-password" {...register('newPassword')} />
        </FormField>

        <FormField label="Confirm new password" error={errors.confirmPassword?.message}>
          <PasswordInput autoComplete="new-password" {...register('confirmPassword')} />
        </FormField>

        <RateLimitAlert rateLimit={rateLimit} />

        <Button
          type="submit"
          variant="gradient"
          fullWidth
          isLoading={isSubmitting}
          disabled={rateLimit.isBlocked}
        >
          Reset password
        </Button>
      </form>
    </AuthCard>
  )
}
