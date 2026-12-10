import { useRef, type MouseEvent } from 'react'
import { Outlet } from 'react-router'
import Navbar from '../components/layout/Navbar'
import Footer from '../components/layout/Footer'
import EmailVerificationBanner from '../components/layout/EmailVerificationBanner'

export default function PublicLayout() {
  const mainRef = useRef<HTMLElement>(null)

  // Focus main ourselves so no #hash history entry is added (keeps Back + scroll restore right)
  const skipToMain = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!mainRef.current) return
    e.preventDefault()
    mainRef.current.focus({ preventScroll: true })
    mainRef.current.scrollIntoView()
  }

  return (
    <div className="flex min-h-svh flex-col">
      {/* Hidden until focused, lets keyboard users jump past the navbar */}
      <a
        href="#main-content"
        onClick={skipToMain}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-pill focus:bg-surface focus:px-4 focus:py-2 focus:text-button focus:text-fg focus:shadow-popup focus:outline-2 focus:outline-line-secondary"
      >
        Skip to main content
      </a>
      <Navbar />
      <EmailVerificationBanner />
      {/* tabIndex -1 so the skip link can move focus here; scroll-mt clears the sticky navbar.
          flex-col lets a page fill the height (e.g. its own background) */}
      <main
        ref={mainRef}
        id="main-content"
        tabIndex={-1}
        className="flex flex-1 scroll-mt-16 flex-col outline-none"
      >
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
