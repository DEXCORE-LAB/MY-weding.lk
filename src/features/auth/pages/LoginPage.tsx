import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useSearchParams } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { safeRedirect } from '../../../utils/safeRedirect'
import Button from '../../../components/ui/Button'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import PasswordInput from '../../../components/form/PasswordInput'
import AuthCard from '../components/AuthCard'
import { authLinkClasses } from '../components/authLinkClasses'
import { loginSchema, type LoginFormValues } from '../schemas/loginSchema'

// Register / the code page send { email, emailVerified? } in the navigation state
// (kept out of the URL)
function readLoginState(state: unknown) {
  if (typeof state !== 'object' || state === null) return { email: '', emailVerified: false }
  return {
    email: 'email' in state && typeof state.email === 'string' ? state.email : '',
    emailVerified: 'emailVerified' in state && state.emailVerified === true,
  }
}

// SMW-49
export default function LoginPage() {
  const { user, login } = useAuth()
  const [searchParams] = useSearchParams()
  const redirect = safeRedirect(searchParams.get('redirect'))
  const { email: prefilledEmail, emailVerified } = readLoginState(useLocation().state)
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: prefilledEmail, password: '' },
  })

  // Coming from Register: email is filled in, so start on the password
  useEffect(() => {
    if (prefilledEmail) setFocus('password')
  }, [prefilledEmail, setFocus])

  // Logged in (also right after a successful submit): go back where they came from,
  // else to their own dashboard. ProtectedRoute bounces a redirect to another role's area
  if (user) return <Navigate to={redirect ?? ROUTES.dashboardFor(user.role)} replace />

  const onSubmit = async (values: LoginFormValues) => {
    setFormError(null)
    try {
      await login(values)
    } catch (error) {
      const status = getErrorStatus(error)
      if (status === 401) setFormError('Invalid email or password')
      else if (status === 403) {
        setFormError('This account has been disabled. Contact us if you think this is a mistake.')
      } else if (!applyFieldErrors(error, setError, ['email', 'password'])) {
        setFormError(getErrorMessage(error))
      }
    }
  }

  return (
    <AuthCard
      title="Welcome back"
      description="Log in to keep planning your wedding."
      footer={
        <>
          Don't have an account?{' '}
          <Link to={ROUTES.REGISTER} className={authLinkClasses}>
            Register
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        {formError && <FormAlert>{formError}</FormAlert>}
        {/* SMW-93: came from the code page */}
        {emailVerified && !formError && (
          <FormAlert variant="success">Your email is verified. Log in to continue.</FormAlert>
        )}

        <FormField label="Email" error={errors.email?.message}>
          <Input
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            {...register('email')}
          />
        </FormField>

        <div className="flex flex-col gap-2">
          <FormField label="Password" error={errors.password?.message}>
            <PasswordInput autoComplete="current-password" {...register('password')} />
          </FormField>
          <Link
            to={ROUTES.FORGOT_PASSWORD}
            className={`self-end text-small ${authLinkClasses}`}
          >
            Forgot password?
          </Link>
        </div>

        <Button type="submit" variant="gradient" fullWidth isLoading={isSubmitting}>
          Log in
        </Button>
      </form>
    </AuthCard>
  )
}
