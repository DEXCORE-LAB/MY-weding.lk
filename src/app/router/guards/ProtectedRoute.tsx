import { Navigate, Outlet, useLocation } from 'react-router'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import type { Role } from '../../../types/role'
import Loader from '../../../components/ui/Loader'

type ProtectedRouteProps = {
  allowedRoles?: Role[]
}

// UX only — the backend checks the token and role on every request
// TODO(M1): logged-in couple on public /vendors, /forum or /gallery → redirect to /couple version
export default function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { status, user } = useAuth()
  const location = useLocation()

  // AuthProvider waits for this already; just in case
  if (status === 'loading') return <Loader centered size="lg" />

  if (!user) {
    const here = location.pathname + location.search + location.hash
    return <Navigate to={ROUTES.loginWithRedirect(here)} replace />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={ROUTES.dashboardFor(user.role)} replace />
  }

  return <Outlet />
}
