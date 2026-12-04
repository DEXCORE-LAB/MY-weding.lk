import { Outlet } from 'react-router'
import EmailVerificationBanner from '../components/layout/EmailVerificationBanner'

// TODO: dashboard sidebar (owner TBD)
export default function VendorLayout() {
  return (
    <div className="min-h-svh">
      {/* TODO(M1): move into the content area once the sidebar exists */}
      <EmailVerificationBanner />
      <main>
        <Outlet />
      </main>
    </div>
  )
}
