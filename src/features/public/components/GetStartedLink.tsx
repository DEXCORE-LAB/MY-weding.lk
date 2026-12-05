import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import ButtonLink from '../../../components/ui/ButtonLink'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'

type GetStartedLinkProps = {
  // Text shown to logged-out visitors
  children: ReactNode
  // Layout only (e.g. margin)
  className?: string
}

// Register for visitors, own dashboard once logged in (same helper the login page uses)
export default function GetStartedLink({ children, className }: GetStartedLinkProps) {
  const { user } = useAuth()

  if (user) {
    return (
      <ButtonLink
        to={ROUTES.dashboardFor(user.role)}
        variant="gradient"
        leftIcon={<ArrowRight />}
        className={className}
      >
        Go to dashboard
      </ButtonLink>
    )
  }

  return (
    <ButtonLink
      to={ROUTES.REGISTER}
      variant="gradient"
      leftIcon={<ArrowRight />}
      className={className}
    >
      {children}
    </ButtonLink>
  )
}
