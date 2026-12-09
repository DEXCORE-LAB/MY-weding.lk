import { Link, Navigate } from 'react-router'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import ButtonLink from '../../../components/ui/ButtonLink'
import PageContainer from '../../../components/layout/PageContainer'
import { authLinkClasses } from '../components/authLinkClasses'

// SMW-92 — real design comes in step 2
export default function RegisterChooserPage() {
  const { user } = useAuth()
  if (user) return <Navigate to={ROUTES.dashboardFor(user.role)} replace />

  return (
    <PageContainer className="flex flex-1 flex-col items-center justify-center gap-6 py-10">
      <h1 className="text-h1 text-fg">Join Start My Wedding</h1>
      <div className="flex flex-wrap justify-center gap-4">
        <ButtonLink to={ROUTES.REGISTER_COUPLE} variant="gradient">
          Join as a couple
        </ButtonLink>
        <ButtonLink to={ROUTES.REGISTER_VENDOR} variant="gradient">
          Join as a vendor
        </ButtonLink>
      </div>
      <p className="text-body text-fg">
        Already have an account?{' '}
        <Link to={ROUTES.LOGIN} className={authLinkClasses}>
          Log in
        </Link>
      </p>
    </PageContainer>
  )
}
