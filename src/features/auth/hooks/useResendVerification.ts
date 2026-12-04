import { useCallback, useRef, useState } from 'react'
import { useAuth } from '../../../hooks/useAuth'
import { getAccessToken } from '../../../lib/accessToken'
import { notify } from '../../../lib/notify'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { resendVerification } from '../api/authApi'

// SMW-51. "Send a new link" for the logged-in user (verify page + reminder banner)
export function useResendVerification() {
  const email = useAuth().user?.email
  const [isSending, setIsSending] = useState(false)
  // State updates are async, so a fast double click could slip past isSending
  const sendingRef = useRef(false)

  const resend = useCallback(async () => {
    if (sendingRef.current) return
    sendingRef.current = true
    setIsSending(true)
    try {
      await resendVerification()
      notify.success(
        email ? `We've sent a new link to ${email}.` : "We've sent you a new verification link.",
      )
    } catch (error) {
      if (getErrorStatus(error) === 401) {
        // No token left = the refresh failed and the "session expired" toast already showed
        if (getAccessToken()) notify.error('Please log in again to get a new link.')
        return
      }
      // 403 "Account is disabled", network errors, 500s
      notify.error(error, "We couldn't send a new link. Please try again.")
    } finally {
      sendingRef.current = false
      setIsSending(false)
    }
  }, [email])

  return { resend, isSending }
}
