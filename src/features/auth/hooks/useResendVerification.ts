import { useCallback, useRef, useState } from 'react'
import { notify } from '../../../lib/notify'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getRetryAfter } from '../../../utils/getRetryAfter'
import { resendVerification } from '../api/authApi'
import { AUTH_ERROR_CODES } from '../constants/authErrorCodes'
import { RESEND_COOLDOWN_SECONDS, setResendAvailableIn } from '../utils/pendingVerification'

// What happened, so the caller can restart its countdown. busy = a send was already running
export type ResendResult =
  | { status: 'sent'; waitSeconds: number }
  | { status: 'cooldown'; waitSeconds: number }
  | { status: 'failed' | 'busy' }

// SMW-93. Emails a new 6-digit code (public endpoint: takes the email, no login needed).
// Shows the toasts itself and keeps the stored countdown in step with the backend
export function useResendVerification() {
  const [isSending, setIsSending] = useState(false)
  // State updates are async, so a fast double click could slip past isSending
  const sendingRef = useRef(false)

  const resend = useCallback(async (email: string): Promise<ResendResult> => {
    if (sendingRef.current) return { status: 'busy' }
    sendingRef.current = true
    setIsSending(true)
    try {
      await resendVerification({ email })
      setResendAvailableIn(email, RESEND_COOLDOWN_SECONDS)
      notify.success(`We've sent a new code to ${email}.`)
      return { status: 'sent', waitSeconds: RESEND_COOLDOWN_SECONDS }
    } catch (error) {
      if (getErrorCode(error) === AUTH_ERROR_CODES.RESEND_COOLDOWN) {
        // The backend's own count wins (e.g. a code sent from another tab)
        const waitSeconds = getRetryAfter(error) ?? RESEND_COOLDOWN_SECONDS
        setResendAvailableIn(email, waitSeconds)
        // "Please wait 42 seconds before requesting a new code."
        notify.info(getErrorMessage(error, 'Please wait a moment before requesting a new code.'))
        return { status: 'cooldown', waitSeconds }
      }
      notify.error(error, "We couldn't send a new code. Please try again.")
      return { status: 'failed' }
    } finally {
      sendingRef.current = false
      setIsSending(false)
    }
  }, [])

  return { resend, isSending }
}
