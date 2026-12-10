import { useCallback, useRef, useState } from 'react'
import { notify } from '../../../lib/notify'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { resendVerification } from '../api/authApi'
import { AUTH_ERROR_CODES } from '../constants/authErrorCodes'

// SMW-93. Emails a new 6-digit code. Public endpoint, so it takes the email, no login needed.
// TODO(M1): cooldown countdown comes in SMW-93 step 4
export function useResendVerification() {
  const [isSending, setIsSending] = useState(false)
  // State updates are async, so a fast double click could slip past isSending
  const sendingRef = useRef(false)

  const resend = useCallback(async (email: string) => {
    if (sendingRef.current) return
    sendingRef.current = true
    setIsSending(true)
    try {
      await resendVerification({ email })
      notify.success(`We've sent a new code to ${email}.`)
    } catch (error) {
      if (getErrorCode(error) === AUTH_ERROR_CODES.RESEND_COOLDOWN) {
        // "Please wait 42 seconds before requesting a new code."
        notify.info(getErrorMessage(error, 'Please wait a moment before requesting a new code.'))
        return
      }
      notify.error(error, "We couldn't send a new code. Please try again.")
    } finally {
      sendingRef.current = false
      setIsSending(false)
    }
  }, [])

  return { resend, isSending }
}
