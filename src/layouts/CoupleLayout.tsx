import { Outlet } from 'react-router'
import {
  Images,
  LayoutDashboard,
  LifeBuoy,
  ListChecks,
  Mail,
  MailCheck,
  MessagesSquare,
  ShoppingBag,
  UserRound,
  Users,
  Wallet,
} from 'lucide-react'
import DashboardSidebar, { type SidebarLink } from '../components/layout/DashboardSidebar'
import EmailVerificationBanner from '../components/layout/EmailVerificationBanner'
import ThemeToggle from '../components/layout/ThemeToggle'
import { ROUTES } from '../constants/routes'

// Built pages only, in the Figma order: the rest come with their own tickets
const COUPLE_LINKS: SidebarLink[] = [
  // end: every couple page starts with /couple, so match this one exactly
  { label: 'Overview', to: ROUTES.COUPLE, icon: LayoutDashboard, end: true },
  { label: 'Wedding tasks', to: ROUTES.COUPLE_TASKS, icon: ListChecks },
  { label: 'Budget', to: ROUTES.COUPLE_BUDGET, icon: Wallet },
  { label: 'Vendor marketplace', to: ROUTES.COUPLE_VENDORS, icon: ShoppingBag },
  { label: 'Guest management', to: ROUTES.COUPLE_GUESTS, icon: Users },
  { label: 'Invitations', to: ROUTES.COUPLE_INVITATIONS, icon: Mail },
  { label: 'RSVPs', to: ROUTES.COUPLE_RSVP, icon: MailCheck },
  { label: 'Forum', to: ROUTES.COUPLE_FORUM, icon: MessagesSquare },
  { label: 'Gallery', to: ROUTES.COUPLE_GALLERY, icon: Images },
  { label: 'Profile', to: ROUTES.COUPLE_PROFILE, icon: UserRound },
  { label: 'Support', to: ROUTES.COUPLE_SUPPORT, icon: LifeBuoy },
]

export default function CoupleLayout() {
  return (
    <div className="min-h-svh md:flex">
      <DashboardSidebar label="Couple" links={COUPLE_LINKS} footer={<ThemeToggle />} />
      <div className="flex min-w-0 flex-1 flex-col">
        <EmailVerificationBanner />
        <main className="flex flex-1 flex-col">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
