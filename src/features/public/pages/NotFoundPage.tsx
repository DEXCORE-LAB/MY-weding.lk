import { Link } from 'react-router'
import { ROUTES } from '../../../constants/routes'

// Placeholder — Member 4 (M4-5)
export default function NotFoundPage() {
  return (
    <section className="p-8">
      <h1 className="text-2xl font-semibold text-primary">404 – Page Not Found</h1>
      <p className="mt-2 text-secondary">Coming soon</p>
      <Link to={ROUTES.HOME} className="mt-4 inline-block text-accent underline">
        Back to home
      </Link>
    </section>
  )
}
