import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router'
import { LogOut } from 'lucide-react'
import { ROUTES } from '../constants/routes'
import PageContainer from '../components/layout/PageContainer'
import Button from '../components/ui/Button'
import { useAuth } from '../hooks/useAuth'
import { useForceLightTheme } from '../hooks/useTheme'
import { notify } from '../lib/notify'
import { cn } from '../utils/cn'

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary'

// Temporary admin header (SMW-105) until the real dashboard sidebar is built
function AdminHeader() {
  const { logout } = useAuth()
  const [loggingOut, setLoggingOut] = useState(false)

  // The guard sends us to login once logged out, so no state updates after this
  const handleLogout = async () => {
    setLoggingOut(true)
    await logout()
    notify.success('You have been logged out.')
  }

  return (
    <header className="border-b border-line-subtle bg-surface">
      <PageContainer className="flex min-h-16 flex-wrap items-center gap-x-6 gap-y-2 py-2">
        <Link
          to={ROUTES.HOME}
          className={cn('font-script text-h1 font-normal leading-none text-fg-accent', focusRing)}
        >
          Start My Wedding
        </Link>
        <nav aria-label="Admin" className="flex-1">
          <ul className="flex flex-wrap gap-x-6">
            <li>
              <NavLink
                to={ROUTES.ADMIN_VENDOR_APPROVALS}
                className={({ isActive }) =>
                  cn(
                    'inline-block border-b-2 py-1 text-body font-medium',
                    isActive
                      ? 'border-secondary text-fg'
                      : 'border-transparent text-fg-brand underline-offset-4 hover:underline focus-visible:underline',
                    focusRing,
                  )
                }
              >
                Vendor applications
              </NavLink>
            </li>
          </ul>
        </nav>
        <Button
          variant="secondary"
          leftIcon={<LogOut />}
          isLoading={loggingOut}
          onClick={handleLogout}
        >
          Log out
        </Button>
      </PageContainer>
    </header>
  )
}

// TODO: dashboard sidebar (owner TBD)
export default function AdminLayout() {
  useForceLightTheme()
  return (
    <div className="flex min-h-svh flex-col">
      <AdminHeader />
      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>
    </div>
  )
}
