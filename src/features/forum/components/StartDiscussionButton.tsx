import { useState } from 'react'
import { useLocation } from 'react-router'
import { LogIn, Plus } from 'lucide-react'
import Button from '../../../components/ui/Button'
import ButtonLink from '../../../components/ui/ButtonLink'
import type { ButtonVariant } from '../../../components/ui/buttonStyles'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import { canPostInForum } from '../constants/forumPermissions'
import StartDiscussionModal from './StartDiscussionModal'

type StartDiscussionButtonProps = {
  // secondary on the banner gradient
  variant?: ButtonVariant
}

// Logged out -> login and back here; couples and vendors open the form; admins see nothing
export default function StartDiscussionButton({ variant = 'primary' }: StartDiscussionButtonProps) {
  const { user } = useAuth()
  const location = useLocation()
  const [open, setOpen] = useState(false)

  if (!user) {
    const here = location.pathname + location.search
    return (
      <ButtonLink
        to={ROUTES.loginWithRedirect(here)}
        variant={variant}
        leftIcon={<LogIn aria-hidden="true" />}
      >
        Log in to post
      </ButtonLink>
    )
  }

  if (!canPostInForum(user.role)) return null

  return (
    <>
      <Button variant={variant} leftIcon={<Plus aria-hidden="true" />} onClick={() => setOpen(true)}>
        Start a discussion
      </Button>
      {open && <StartDiscussionModal onClose={() => setOpen(false)} />}
    </>
  )
}
