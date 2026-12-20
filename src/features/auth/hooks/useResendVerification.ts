import { useCallback, useRef, useState } from 'react'
import { notify } from '../../../lib/notify'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getRetryAfter } from '../../../utils/getRetryAfter'
import { resendVerification, sendSmsCode, SmsNotAvailableError } from '../api/authApi'
import type { VerificationMethod } from '../components/VerificationMethodToggle'
import { AUTH_ERROR_CODES } from '../constants/authErrorCodes'
import {
  markCodeSent,
  markSmsCodeSent,
  RESEND_COOLDOWN_SECONDS,
  setResendAvailableIn,
  setSmsResendAvailableIn,
} from '../utils/pendingVerification'
import { formatWaitForSpeech } from '../utils/formatWaitForSpeech'

const SMS_COOLDOWN_CODES: (string | undefined)[] = [
  AUTH_ERROR_CODES.SMS_RESEND_COOLDOWN,
  AUTH_ERROR_CODES.SMS_DAILY_LIMIT,
]

// What happened, so the caller can restart its countdown. busy = a send was already running;
// unavailable = SMS isn't built yet (no request made, no toast: the form shows it)
export type ResendResult =
  | { status: 'sent'; waitSeconds: number }
  | { status: 'cooldown'; waitSeconds: number }
  | { status: 'failed' | 'busy' | 'unavailable' }

// SMW-93. Emails a new 6-digit code (public endpoint: takes the email, no login needed).
// Shows the toasts itself and keeps the stored countdown in step with the backend.
// method SMS (SMW-94): texts the code instead, with its own stored countdown
export function useResendVerification(method: VerificationMethod = 'EMAIL') {
  const [isSending, setIsSending] = useState(false)
  // State updates are async, so a fast double click could slip past isSending
  const sendingRef = useRef(false)

  const resend = useCallback(async (email: string): Promise<ResendResult> => {
    if (sendingRef.current) return { status: 'busy' }
    sendingRef.current = true
    setIsSending(true)
    try {
      if (method === 'SMS') return await sendSms(email)
      await resendVerification({ email })
      markCodeSent(email)
      notify.success(`We've sent a new code to ${email}.`)
      return { status: 'sent', waitSeconds: RESEND_COOLDOWN_SECONDS }
    } catch (error) {
      const errorCode = getErrorCode(error)
      if (errorCode === AUTH_ERROR_CODES.RESEND_COOLDOWN) {
        // The backend's own count wins (e.g. a code sent from another tab)
        const waitSeconds = getRetryAfter(error) ?? RESEND_COOLDOWN_SECONDS
        setResendAvailableIn(email, waitSeconds)
        // "Please wait 42 seconds before requesting a new code."
        notify.info(getErrorMessage(error, 'Please wait a moment before requesting a new code.'))
        return { status: 'cooldown', waitSeconds }
      }
      if (errorCode === AUTH_ERROR_CODES.RATE_LIMIT_EXCEEDED) {
        // SMW-106: same countdown as the cooldown. No Retry-After = nothing to wait for
        const retryAfter = getRetryAfter(error)
        const waitSeconds = retryAfter ?? 0
        setResendAvailableIn(email, waitSeconds)
        // Our words, not the backend's raw seconds (can be ~80000)
        notify.info(
          retryAfter
            ? `Too many attempts. Please try again in ${formatWaitForSpeech(retryAfter)}.`
            : getErrorMessage(error, 'Too many attempts. Please try again later.'),
        )
        return { status: 'cooldown', waitSeconds }
      }
      notify.error(error, "We couldn't send a new code. Please try again.")
      return { status: 'failed' }
    } finally {
      sendingRef.current = false
      setIsSending(false)
    }
  }, [method])

  return { resend, isSending }
}

// The SMS branch of resend (sending flags are handled by the caller)
async function sendSms(email: string): Promise<ResendResult> {
  try {
    await sendSmsCode({ email })
    markSmsCodeSent(email)
    notify.success("We've sent a new code to your phone.")
    return { status: 'sent', waitSeconds: RESEND_COOLDOWN_SECONDS }
  } catch (error) {
    if (error instanceof SmsNotAvailableError) return { status: 'unavailable' }
    if (SMS_COOLDOWN_CODES.includes(getErrorCode(error))) {
      const waitSeconds = getRetryAfter(error) ?? RESEND_COOLDOWN_SECONDS
      setSmsResendAvailableIn(email, waitSeconds)
      notify.info(getErrorMessage(error, 'Please wait a moment before requesting a new code.'))
      return { status: 'cooldown', waitSeconds }
    }
    notify.error(error, "We couldn't send a code by SMS. Please try again.")
    return { status: 'failed' }
  }
}
