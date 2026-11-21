import { Outlet } from 'react-router'

// TODO(M3): Navbar + Footer (M3-3)
export default function PublicLayout() {
  return (
    <div className="min-h-svh">
      <main>
        <Outlet />
      </main>
    </div>
  )
}
