import { Link, Outlet } from 'react-router'
import { ROUTES } from '../constants/routes'
import PageContainer from '../components/layout/PageContainer'
import ThemeToggle from '../components/layout/ThemeToggle'

// Login, register, password pages: logo home + theme toggle, page content centred
export default function AuthLayout() {
  return (
    <div className="flex min-h-svh flex-col">
      <PageContainer as="header" className="flex h-16 items-center justify-between gap-4">
        <Link
          to={ROUTES.HOME}
          className="font-script text-h1 font-normal leading-none text-fg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary"
        >
          Start My Wedding
        </Link>
        <ThemeToggle />
      </PageContainer>
      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>
    </div>
  )
}
