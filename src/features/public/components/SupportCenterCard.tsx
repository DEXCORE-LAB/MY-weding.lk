import { LifeBuoy, LogIn } from 'lucide-react'
import ButtonLink from '../../../components/ui/ButtonLink'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'

// Support tickets are for couples and vendors (SMW-138); admins see nothing
export default function SupportCenterCard() {
  const { user } = useAuth()
  if (user?.role === 'ADMIN') return null

  return (
    <section
      aria-labelledby="support-center-title"
      className="flex max-w-2xl flex-col items-start gap-4 rounded-card border border-line-subtle bg-surface p-6 sm:p-8"
    >
      <div className="flex flex-col gap-2">
        <h2 id="support-center-title" className="text-h3 text-fg">
          Support center
        </h2>
        <p className="text-body text-fg-secondary">
          Have an account? Open a support ticket and follow our replies in your dashboard.
        </p>
      </div>
      {user ? (
        <ButtonLink
          to={user.role === 'VENDOR' ? ROUTES.VENDOR_SUPPORT : ROUTES.COUPLE_SUPPORT}
          leftIcon={<LifeBuoy />}
        >
          Support center
        </ButtonLink>
      ) : (
        // Back here after login: we don't know yet if it's a couple or a vendor
        <ButtonLink to={ROUTES.loginWithRedirect(ROUTES.CONTACT)} leftIcon={<LogIn />}>
          Log in to get support
        </ButtonLink>
      )}
    </section>
  )
}
