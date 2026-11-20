import { Outlet } from 'react-router'

// TODO: dashboard sidebar (owner TBD)
export default function CoupleLayout() {
  return (
    <div className="min-h-svh">
      <main>
        <Outlet />
      </main>
    </div>
  )
}
