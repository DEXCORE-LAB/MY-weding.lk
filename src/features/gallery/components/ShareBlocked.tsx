import { CalendarHeart, LifeBuoy, Store, type LucideIcon } from 'lucide-react'
import ButtonLink from '../../../components/ui/ButtonLink'
import EmptyState from '../../../components/ui/EmptyState'
import { ROUTES } from '../../../constants/routes'
import type { GalleryBlockedReason } from '../types/coupleGallery'

type BlockedText = {
  icon: LucideIcon
  title: string
  description: string
  to: string
  linkLabel: string
}

const BLOCKED_TEXTS: Record<GalleryBlockedReason, BlockedText> = {
  GALLERY_BOOKING_REQUIRED: {
    icon: Store,
    title: 'Book a vendor first',
    description: 'You need at least one booking to share your wedding.',
    to: ROUTES.COUPLE_VENDORS,
    linkLabel: 'Find vendors',
  },
  GALLERY_WEDDING_DETAILS_REQUIRED: {
    icon: CalendarHeart,
    title: 'Add your wedding date and district',
    description: 'Your post shows both, so we need them before you share your wedding.',
    to: ROUTES.COUPLE_PROFILE,
    linkLabel: 'Add wedding details',
  },
  // Accounts from before SMW-94; the text is LP's
  GALLERY_NAMES_REQUIRED: {
    icon: LifeBuoy,
    title: "You can't share your wedding yet",
    description:
      'Your account has no bride and groom names yet. Please contact support to share your wedding.',
    to: ROUTES.COUPLE_SUPPORT,
    linkLabel: 'Contact support',
  },
}

// Shown instead of the form, so nobody uploads photos for nothing
export default function ShareBlocked({ reason }: { reason: GalleryBlockedReason | null }) {
  const text = BLOCKED_TEXTS[reason ?? 'GALLERY_BOOKING_REQUIRED']

  return (
    <EmptyState
      icon={text.icon}
      title={text.title}
      description={text.description}
      actionSlot={<ButtonLink to={text.to}>{text.linkLabel}</ButtonLink>}
    />
  )
}
