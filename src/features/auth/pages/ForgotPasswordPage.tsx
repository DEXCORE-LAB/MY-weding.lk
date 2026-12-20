import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, KeyRound } from 'lucide-react'
import { ROUTES } from '../../../constants/routes'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import Button from '../../../components/ui/Button'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import AuthCard from '../components/AuthCard'
import RateLimitAlert from '../components/RateLimitAlert'
import { useRateLimit } from '../hooks/useRateLimit'
import { authLinkClasses } from '../components/authLinkClasses'
import { forgotPassword } from '../api/authApi'
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from '../schemas/forgotPasswordSchema'

// SMW-50. Same answer for every email, so nobody can check which accounts exist
export default function ForgotPasswordPage() {
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const successRef = useRef<HTMLDivElement>(null)
  const cameBack = useRef(false)
  // 429 RATE_LIMIT_EXCEEDED (SMW-106)
  const rateLimit = useRateLimit()

  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  })

  // The submit button disappears, so move focus to the message (or back to the field)
  useEffect(() => {
    if (submittedEmail) successRef.current?.focus()
    else if (cameBack.current) setFocus('email')
  }, [submittedEmail, setFocus])

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    if (rateLimit.isBlocked) return
    setFormError(null)
    rateLimit.clear()
    try {
      await forgotPassword(values)
      setSubmittedEmail(values.email)
    } catch (error) {
      if (rateLimit.handleError(error)) return
      if (!applyFieldErrors(error, setError, ['email'])) {
        setFormError(getErrorMessage(error))
      }
    }
  }

  const tryAgain = () => {
    cameBack.current = true
    setSubmittedEmail(null)
  }

  return (
    <AuthCard
      icon={KeyRound}
      title={submittedEmail ? 'Check your email' : 'Forgot your password?'}
      description={
        submittedEmail
          ? 'Follow the link in the email to choose a new password.'
          : "Enter the email linked to your account and we'll send you a link to reset your password."
      }
      footer={
        <Link to={ROUTES.LOGIN} className={`inline-flex items-center gap-1.5 ${authLinkClasses}`}>
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to log in
        </Link>
      }
    >
      {submittedEmail ? (
        <div ref={successRef} tabIndex={-1} className="flex flex-col gap-5 outline-none">
          <FormAlert variant="success">
            If an account exists for that email, we've sent a reset link. It can take a few
            minutes, so check your spam folder too.
          </FormAlert>
          <p className="text-body text-fg-secondary">
            Email entered: <span className="font-semibold break-all text-fg">{submittedEmail}</span>
          </p>
          <Button variant="secondary" fullWidth onClick={tryAgain}>
            Try a different email
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
          {formError && <FormAlert>{formError}</FormAlert>}

          <FormField label="Email" error={errors.email?.message}>
            <Input
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="you@example.com"
              {...register('email')}
            />
          </FormField>

          <RateLimitAlert rateLimit={rateLimit} />

          <Button
            type="submit"
            variant="gradient"
            fullWidth
            isLoading={isSubmitting}
            disabled={rateLimit.isBlocked}
          >
            Send reset link
          </Button>
        </form>
      )}
    </AuthCard>
  )
}
