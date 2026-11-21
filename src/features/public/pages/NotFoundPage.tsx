import { Link } from 'react-router'
import { ROUTES } from '../../../constants/routes'

// Placeholder — Member 4 (M4-5)
export default function NotFoundPage() {
  return (
    <section className="p-8">
      <h1 className="text-h2 font-semibold text-fg">404 – Page Not Found</h1>
      <p className="mt-2 text-fg-secondary">Coming soon</p>
      <Link to={ROUTES.HOME} className="mt-4 inline-block text-fg-accent underline">
        Back to home
      </Link>
    </section>
  )
}
