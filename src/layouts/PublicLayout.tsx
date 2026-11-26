import { Outlet } from 'react-router'
import Navbar from '../components/layout/Navbar'
import Footer from '../components/layout/Footer'

export default function PublicLayout() {
  return (
    <div className="flex min-h-svh flex-col">
      {/* Hidden until focused, lets keyboard users jump past the navbar */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-pill focus:bg-surface focus:px-4 focus:py-2 focus:text-button focus:text-fg focus:shadow-popup focus:outline-2 focus:outline-line-secondary"
      >
        Skip to main content
      </a>
      <Navbar />
      {/* tabIndex -1 so the skip link can move focus here; scroll-mt clears the sticky navbar */}
      <main id="main-content" tabIndex={-1} className="flex-1 scroll-mt-16 outline-none">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
