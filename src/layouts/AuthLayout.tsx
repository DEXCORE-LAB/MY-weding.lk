import { Outlet } from 'react-router'

// TODO(M1): real auth layout
export default function AuthLayout() {
  return (
    <div className="min-h-svh">
      <main>
        <Outlet />
      </main>
    </div>
  )
}
