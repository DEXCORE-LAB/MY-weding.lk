import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import Button from '../../../components/ui/Button'
import CodeInput from '../../../components/form/CodeInput'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import {
  SMS_NOT_AVAILABLE_MESSAGE,
  SmsNotAvailableError,
  verifyEmail,
  verifySmsCode,
} from '../api/authApi'
import { useRateLimit } from '../hooks/useRateLimit'
import { useResendVerification } from '../hooks/useResendVerification'
import RateLimitAlert from './RateLimitAlert'
import ResendCodeButton from './ResendCodeButton'
import CodeExpiryTimer from './CodeExpiryTimer'
import type { VerificationMethod } from './VerificationMethodToggle'
import { AUTH_ERROR_CODES } from '../constants/authErrorCodes'
import { verifyCodeSchema, type VerifyCodeFormValues } from '../schemas/verifyEmailSchema'
import type { VerifyEmailResponse } from '../types/auth'
import { CODE_EXPIRY_MINUTES } from '../utils/pendingVerification'

const WRONG_CODE = {
  EMAIL: 'That code is wrong or has expired. Check your newest email, or get a new code.',
  SMS: 'That code is wrong or has expired. Check your newest text message, or get a new code.',
}
const LOCKED = 'Too many wrong tries, so this code no longer works. Get a new code to try again.'

type VerifyCodeFormProps = {
  email: string
  // ms timestamp from storage; unknown (0) = allowed now, a 429 then sets the real wait
  resendAvailableAt?: number
  // ms timestamp of the newest code (SMW-94); unknown = no expiry timer
  codeSentAt?: number
  // Runs after a 2xx; the vendor token is in result, couples get null
  onVerified: (result: VerifyEmailResponse | null) => Promise<void> | void
  // SMS (SMW-94): texts and checks the code instead. Default EMAIL
  method?: VerificationMethod
  // No code sent on this channel yet: a "Send code" button instead of the resend line
  needsFirstSend?: boolean
  // Off when the form appears after a click elsewhere (focus stays there)
  autoFocusCode?: boolean
}

// SMW-93. The 6-digit code form. Submits on the button or Enter only: each try counts
// (5 per code), so a half-typed or mis-pasted code must never be sent by itself
export default function VerifyCodeForm({
  email,
  resendAvailableAt = 0,
  codeSentAt,
  onVerified,
  method = 'EMAIL',
  needsFirstSend = false,
  autoFocusCode = true,
}: VerifyCodeFormProps) {
  const [formError, setFormError] = useState<string | null>(null)
  // Too many tries: only a new code unlocks it
  const [locked, setLocked] = useState(false)
  const [resendAt, setResendAt] = useState(resendAvailableAt)
  const [sentAt, setSentAt] = useState(codeSentAt)
  // Screen readers only hear these two moments, never the ticking numbers
  const [announcement, setAnnouncement] = useState('')
  // Bumped to move focus to the code field: the resend button remounts disabled (key),
  // so the focus it had would be lost
  const [focusCodeCount, setFocusCodeCount] = useState(0)
  const [awaitingFirstSend, setAwaitingFirstSend] = useState(needsFirstSend)
  const { resend, isSending } = useResendVerification(method)
  // Only for "Verify and continue" (SMW-106). Resend has its own countdown, toast and
  // announcement, so each response is announced once, by one of them
  const rateLimit = useRateLimit()

  const {
    control,
    handleSubmit,
    setError,
    setFocus,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<VerifyCodeFormValues>({
    resolver: zodResolver(verifyCodeSchema),
    defaultValues: { code: '' },
  })

  useEffect(() => {
    if (focusCodeCount > 0) setFocus('code')
  }, [focusCodeCount, setFocus])

  const handleResend = async () => {
    setAnnouncement('')
    const result = await resend(email)
    if (result.status === 'unavailable') {
      setFormError(SMS_NOT_AVAILABLE_MESSAGE)
      return
    }
    if (result.status === 'sent' || result.status === 'cooldown') {
      setAwaitingFirstSend(false)
      const waitEnd = Date.now() + result.waitSeconds * 1000
      // A real send starts a fresh 60 s; a 429 never shortens a longer wait (SMW-106)
      setResendAt((current) =>
        result.status === 'sent' ? waitEnd : Math.max(current, waitEnd),
      )
      setFocusCodeCount((count) => count + 1)
    }
    if (result.status === 'sent') {
      // The old code is dead now: start clean
      reset({ code: '' })
      setSentAt(Date.now())
      setLocked(false)
      setFormError(null)
    }
  }

  const onSubmit = async ({ code }: VerifyCodeFormValues) => {
    if (rateLimit.isBlocked) return
    setFormError(null)
    rateLimit.clear()
    try {
      if (method === 'SMS') {
        // TODO(M1): what follows depends on the open decision in authApi (phone = verified?)
        await verifySmsCode({ email, code })
        await onVerified(null)
      } else {
        const result = await verifyEmail({ email, code })
        await onVerified(result)
      }
    } catch (error) {
      const errorCode = getErrorCode(error)
      if (error instanceof SmsNotAvailableError) {
        setFormError(error.message)
      } else if (rateLimit.handleError(error)) {
        // Shown above the button; the code and the lock state stay as they were
      } else if (errorCode === AUTH_ERROR_CODES.VERIFICATION_CODE_INVALID) {
        setError('code', { type: 'server', message: WRONG_CODE[method] }, { shouldFocus: true })
      } else if (errorCode === AUTH_ERROR_CODES.VERIFICATION_CODE_LOCKED) {
        setLocked(true)
        setFormError(LOCKED)
      } else if (!applyFieldErrors(error, setError, ['code'])) {
        setFormError(getErrorMessage(error))
      }
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
      {formError && <FormAlert>{formError}</FormAlert>}

      {/* Timer sits close under the boxes */}
      <div className="flex flex-col gap-2">
        <FormField
          label="Verification code"
          // With a known send time the timer below says it
          hint={
            sentAt === undefined
              ? `6 digits. The code expires ${CODE_EXPIRY_MINUTES} minutes after we send it.`
              : undefined
          }
          error={errors.code?.message}
        >
          <Controller
            name="code"
            control={control}
            render={({ field }) => (
              <CodeInput
                ref={field.ref}
                name={field.name}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                disabled={locked}
                // The only thing to do on this page
                autoFocus={autoFocusCode}
              />
            )}
          />
        </FormField>

        {sentAt !== undefined && (
          <CodeExpiryTimer
            key={sentAt}
            expiresAt={sentAt + CODE_EXPIRY_MINUTES * 60_000}
            onExpired={() => setAnnouncement('Code expired. Get a new code below.')}
          />
        )}
      </div>

      <RateLimitAlert rateLimit={rateLimit} />

      <Button
        type="submit"
        variant="gradient"
        fullWidth
        isLoading={isSubmitting}
        disabled={locked || rateLimit.isBlocked}
      >
        Verify and continue
      </Button>

      {awaitingFirstSend ? (
        // Only this click sends the first SMS: each one costs money
        <Button variant="outline" fullWidth isLoading={isSending} onClick={handleResend}>
          Send code
        </Button>
      ) : (
        <ResendCodeButton
          key={resendAt}
          availableAt={resendAt}
          isSending={isSending}
          onResend={handleResend}
          onAvailable={() => setAnnouncement('Resend code is available.')}
        />
      )}

      <p role="status" className="sr-only">
        {announcement}
      </p>
    </form>
  )
}
