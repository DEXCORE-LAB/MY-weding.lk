import { useLocation } from 'react-router'
import { Plus } from 'lucide-react'
import Button from '../../../components/ui/Button'
import ButtonLink from '../../../components/ui/ButtonLink'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import { notify } from '../../../lib/notify'

// Sprint 1: display only. Logged out -> login and back here; couples get a toast;
// vendors and admins don't see it
export default function StartDiscussionButton() {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    const here = location.pathname + location.search
    return (
      <ButtonLink to={ROUTES.loginWithRedirect(here)} leftIcon={<Plus aria-hidden="true" />}>
        Start a discussion
      </ButtonLink>
    )
  }

  if (user.role !== 'COUPLE') return null

  return (
    <Button
      leftIcon={<Plus aria-hidden="true" />}
      onClick={() => notify.info('Starting discussions is coming soon')}
    >
      Start a discussion
    </Button>
  )
}
