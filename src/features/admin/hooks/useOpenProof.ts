import { useCallback, useEffect, useRef, useState } from 'react'
import { getProofPdf } from '../api/vendorApplicationsApi'
import { notify } from '../../../lib/notify'
import { getErrorStatus } from '../../../utils/getErrorStatus'

// Long enough for the new tab to load the PDF
const REVOKE_AFTER_MS = 60_000

// Opens a proof PDF in a new tab. The endpoint needs the Bearer token, so we fetch it
// ourselves and open a blob URL; a plain link would get 401
export function useOpenProof() {
  // Application id being opened, so only that button spins
  const [openingId, setOpeningId] = useState<number | null>(null)
  const urls = useRef(new Map<string, number>())

  const revoke = useCallback((url: string) => {
    window.clearTimeout(urls.current.get(url))
    URL.revokeObjectURL(url)
    urls.current.delete(url)
  }, [])

  // Leaving the page frees every PDF still held
  useEffect(() => {
    const held = urls.current
    return () => {
      held.forEach((timer, url) => {
        window.clearTimeout(timer)
        URL.revokeObjectURL(url)
      })
      held.clear()
    }
  }, [])

  const openProof = useCallback(
    async (applicationId: number) => {
      if (openingId !== null) return
      // Open the tab now, while we still have the click: after the await it could be blocked
      const tab = window.open('', '_blank')
      if (!tab) {
        notify.error('Your browser blocked the new tab. Allow pop-ups for this site and try again.')
        return
      }
      // The new tab shouldn't be able to reach this page
      tab.opener = null
      // Just a hint while it loads; some browsers have no body in a blank tab yet
      tab.document.title = 'Loading PDF…'
      if (tab.document.body) tab.document.body.textContent = 'Loading PDF…'

      setOpeningId(applicationId)
      try {
        const pdf = await getProofPdf(applicationId)
        const url = URL.createObjectURL(pdf)
        urls.current.set(
          url,
          window.setTimeout(() => revoke(url), REVOKE_AFTER_MS),
        )
        tab.location.href = url
      } catch (error) {
        tab.close()
        if (getErrorStatus(error) === 404) {
          notify.error("This application's PDF couldn't be found.")
        } else {
          // The error body is a blob here, so only the network/fallback text is possible
          notify.error(error, "Couldn't open the PDF. Please try again.")
        }
      } finally {
        setOpeningId(null)
      }
    },
    [openingId, revoke],
  )

  return { openProof, openingId }
}
