import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import { notify } from '../../../lib/notify'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import Button from '../../../components/ui/Button'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import PasswordInput from '../../../components/form/PasswordInput'
import { registerCouple, registerVendor } from '../api/authApi'
import type { RegisterRequest } from '../types/auth'
import AccountTypePicker from '../components/AccountTypePicker'
import AuthCard from '../components/AuthCard'
import { authLinkClasses } from '../components/authLinkClasses'
import {
  registerSchema,
  type AccountType,
  type RegisterFormInput,
  type RegisterFormValues,
} from '../schemas/registerSchema'

// ?type=vendor / ?type=couple preselects the account type (e.g. "Join as a vendor" links)
function typeFromQuery(value: string | null): AccountType | undefined {
  if (value === 'vendor') return 'VENDOR'
  if (value === 'couple') return 'COUPLE'
  return undefined
}

// SMW-48
export default function RegisterPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormInput, unknown, RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      accountType: typeFromQuery(searchParams.get('type')),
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
    const body: RegisterRequest = {
      fullName: values.fullName,
      email: values.email,
      password: values.password,
      // undefined is left out of the JSON; the backend rejects ""
      phone: values.phone || undefined,
    }

    try {
      await (values.accountType === 'VENDOR' ? registerVendor(body) : registerCouple(body))
      notify.success('Your account has been created. Please log in.')
      navigate(ROUTES.LOGIN, { state: { email: values.email } })
    } catch (error) {
      if (getErrorStatus(error) === 409) {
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
      description="Join Start My Wedding as a couple or a vendor."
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

        <AccountTypePicker
          registration={register('accountType')}
          error={errors.accountType?.message}
        />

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

        <Button type="submit" variant="gradient" fullWidth isLoading={isSubmitting}>
          Create account
        </Button>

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
