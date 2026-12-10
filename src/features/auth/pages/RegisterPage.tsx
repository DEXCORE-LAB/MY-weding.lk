import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { getRetryAfter } from '../../../utils/getRetryAfter'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import PasswordInput from '../../../components/form/PasswordInput'
import { registerCouple, registerVendor } from '../api/authApi'
import { AUTH_ERROR_CODES } from '../constants/authErrorCodes'
import { RESEND_COOLDOWN_SECONDS, savePendingVerification } from '../utils/pendingVerification'
import { clearVendorApplicationToken } from '../utils/vendorApplicationToken'
import CooldownSubmitButton from '../components/CooldownSubmitButton'
import type { AccountType, RegisterRequest } from '../types/auth'
import AuthCard from '../components/AuthCard'
import { authLinkClasses } from '../components/authLinkClasses'
import {
  registerSchema,
  type RegisterFormInput,
  type RegisterFormValues,
} from '../schemas/registerSchema'

type RegisterPageProps = {
  // Fixed by the route: /register/couple or /register/vendor (SMW-92)
  accountType: AccountType
}

const UNDER_REVIEW = "Your application is already under review. We'll email you when it's decided."
const REAPPLY_COOLDOWN =
  'We sent a code to this email less than a minute ago. Please wait a moment, then try again.'

// Outside the component: the hooks lint reads Date.now() in the handler as a render call
function msFromNow(seconds: number) {
  return Date.now() + seconds * 1000
}

const DESCRIPTIONS: Record<AccountType, string> = {
  COUPLE: 'Create your couple account to start planning.',
  VENDOR: 'Create your vendor account to list your business.',
}

// SMW-48 (form), rebuilt per role in SMW-94 / SMW-95
export default function RegisterPage({ accountType }: RegisterPageProps) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)
  // Not an error: under review, or wait a moment (SMW-93)
  const [formInfo, setFormInfo] = useState<string | null>(null)
  // Vendor re-apply within 60 s of the last code (429): submit waits until then
  const [retryAt, setRetryAt] = useState(0)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormInput, unknown, RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    },
  })

  if (user) return <Navigate to={ROUTES.dashboardFor(user.role)} replace />

  const onSubmit = async (values: RegisterFormValues) => {
    setFormError(null)
    setFormInfo(null)
    const body: RegisterRequest = {
      fullName: values.fullName,
      email: values.email,
      password: values.password,
      // undefined is left out of the JSON; the backend rejects ""
      phone: values.phone || undefined,
    }

    try {
      await (accountType === 'VENDOR' ? registerVendor(body) : registerCouple(body))
      // The backend just emailed a code. Stored, so the code page survives a refresh
      savePendingVerification(values.email, accountType)
      // A new registration closes any older application token on the backend too
      clearVendorApplicationToken()
      // Push, not replace: Back lets them fix a mistyped email
      navigate(ROUTES.VERIFY_EMAIL)
    } catch (error) {
      const errorCode = getErrorCode(error)
      if (errorCode === AUTH_ERROR_CODES.VENDOR_REAPPLY_COOLDOWN) {
        const seconds = getRetryAfter(error) ?? RESEND_COOLDOWN_SECONDS
        setRetryAt(msFromNow(seconds))
        setFormInfo(REAPPLY_COOLDOWN)
      } else if (errorCode === AUTH_ERROR_CODES.VENDOR_APPLICATION_UNDER_REVIEW) {
        setFormInfo(UNDER_REVIEW)
      } else if (getErrorStatus(error) === 409) {
        setError('email', { type: 'server', message: 'Email already registered' }, { shouldFocus: true })
      } else if (
        !applyFieldErrors(error, setError, ['fullName', 'email', 'phone', 'password'])
      ) {
        setFormError(getErrorMessage(error))
      }
    }
  }

  return (
    <AuthCard
      title="Create your account"
      description={DESCRIPTIONS[accountType]}
      footer={
        <>
          Already have an account?{' '}
          <Link to={ROUTES.LOGIN} className={authLinkClasses}>
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        {formError && <FormAlert>{formError}</FormAlert>}
        {formInfo && <FormAlert variant="info">{formInfo}</FormAlert>}

        <Link to={ROUTES.REGISTER} className={`self-start text-body ${authLinkClasses}`}>
          Choose a different account type
        </Link>

        <FormField label="Full name" error={errors.fullName?.message}>
          <Input autoComplete="name" {...register('fullName')} />
        </FormField>

        <FormField label="Email" error={errors.email?.message}>
          <Input
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            {...register('email')}
          />
        </FormField>

        <FormField
          label="Phone (optional)"
          hint="For example +94771234567"
          error={errors.phone?.message}
        >
          <Input type="tel" autoComplete="tel" inputMode="tel" {...register('phone')} />
        </FormField>

        <FormField
          label="Password"
          hint="8–72 characters, with at least one letter and one number."
          error={errors.password?.message}
        >
          <PasswordInput autoComplete="new-password" {...register('password')} />
        </FormField>

        <FormField label="Confirm password" error={errors.confirmPassword?.message}>
          <PasswordInput autoComplete="new-password" {...register('confirmPassword')} />
        </FormField>

        <CooldownSubmitButton key={retryAt} availableAt={retryAt} isLoading={isSubmitting}>
          Create account
        </CooldownSubmitButton>

        <p className="text-center text-small text-fg-secondary">
          By creating an account you agree to the{' '}
          <Link to={ROUTES.TERMS} className={authLinkClasses}>
            Terms
          </Link>{' '}
          and{' '}
          <Link to={ROUTES.PRIVACY} className={authLinkClasses}>
            Privacy Policy
          </Link>
          .
        </p>
      </form>
    </AuthCard>
  )
}
