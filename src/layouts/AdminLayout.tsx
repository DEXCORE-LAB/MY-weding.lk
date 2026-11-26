import { Outlet } from 'react-router'
import { useForceLightTheme } from '../hooks/useTheme'

// TODO: dashboard sidebar (owner TBD)
export default function AdminLayout() {
  useForceLightTheme()
  return (
    <div className="min-h-svh">
      <main>
        <Outlet />
      </main>
    </div>
  )
}
