import { useState } from 'react'
import { useLocation } from 'react-router'
import { CalendarHeart } from 'lucide-react'
import Button from '../../../components/ui/Button'
import ButtonLink from '../../../components/ui/ButtonLink'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import CoupleRequestBookingModal, { type BookablePackage } from './CoupleRequestBookingModal'

type CoupleRequestBookingButtonProps = {
  bookablePackage: BookablePackage
}

// On a package card, also on the public vendor page: couples book, guests log in first,
// vendors and admins see nothing
export default function CoupleRequestBookingButton({
  bookablePackage,
}: CoupleRequestBookingButtonProps) {
  const { status, user } = useAuth()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const packageName = <span className="sr-only"> &quot;{bookablePackage.name}&quot;</span>

  // Still checking the session: don't flash the wrong button
  if (status === 'loading') return null
  if (!user) {
    return (
      <ButtonLink to={ROUTES.loginWithRedirect(pathname)} variant="outline">
        <span>Log in to book{packageName}</span>
      </ButtonLink>
    )
  }
  if (user.role !== 'COUPLE') return null

  return (
    <>
      <Button leftIcon={<CalendarHeart />} onClick={() => setOpen(true)}>
        <span>Request booking{packageName}</span>
      </Button>
      {open && (
        <CoupleRequestBookingModal
          bookablePackage={bookablePackage}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}
