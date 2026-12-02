import { useLocation } from 'react-router'
import { Plus } from 'lucide-react'
import Button from '../../../components/ui/Button'
import ButtonLink from '../../../components/ui/ButtonLink'
import type { ButtonVariant } from '../../../components/ui/buttonStyles'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import { notify } from '../../../lib/notify'
import type { Role } from '../../../types/role'

type StartDiscussionButtonProps = {
  // secondary on the banner gradient
  variant?: ButtonVariant
}

// Only these roles can post; any other role doesn't see the button
const CAN_POST: Role[] = ['COUPLE', 'VENDOR']

// Sprint 1: display only. Logged out -> login and back here; couples and vendors get a toast
export default function StartDiscussionButton({ variant = 'primary' }: StartDiscussionButtonProps) {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    const here = location.pathname + location.search
    return (
      <ButtonLink
        to={ROUTES.loginWithRedirect(here)}
        variant={variant}
        leftIcon={<Plus aria-hidden="true" />}
      >
        Start a discussion
      </ButtonLink>
    )
  }

  if (!CAN_POST.includes(user.role)) return null

  return (
    <Button
      variant={variant}
      leftIcon={<Plus aria-hidden="true" />}
      onClick={() => notify.info('Starting discussions is coming soon')}
    >
      Start a discussion
    </Button>
  )
}
