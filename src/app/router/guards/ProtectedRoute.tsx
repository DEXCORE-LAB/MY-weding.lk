import { Outlet } from 'react-router'
import type { Role } from '../../../types/role'

type ProtectedRouteProps = {
  allowedRoles?: Role[]
}

// UX only — backend does the real auth check
// TODO(M1): redirect to login if logged out, away if wrong role
// TODO(M1): logged-in couple on public /vendors, /forum or /gallery → redirect to /couple version
export default function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  void allowedRoles // unused until auth is built
  return <Outlet />
}
