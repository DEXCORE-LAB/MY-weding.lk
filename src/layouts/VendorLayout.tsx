import { Outlet } from 'react-router'
import { CalendarCheck, LifeBuoy, Package, Store } from 'lucide-react'
import DashboardSidebar, { type SidebarLink } from '../components/layout/DashboardSidebar'
import EmailVerificationBanner from '../components/layout/EmailVerificationBanner'
import ThemeToggle from '../components/layout/ThemeToggle'
import { ROUTES } from '../constants/routes'

// Built pages only. Support stays last
const VENDOR_LINKS: SidebarLink[] = [
  { label: 'Business profile', to: ROUTES.VENDOR_BUSINESS_PROFILE, icon: Store },
  { label: 'Packages', to: ROUTES.VENDOR_PACKAGES, icon: Package },
  { label: 'Bookings', to: ROUTES.VENDOR_BOOKINGS, icon: CalendarCheck },
  { label: 'Support', to: ROUTES.VENDOR_SUPPORT, icon: LifeBuoy },
]

export default function VendorLayout() {
  return (
    <div className="min-h-svh md:flex">
      <DashboardSidebar label="Vendor" links={VENDOR_LINKS} footer={<ThemeToggle />} />
      <div className="flex min-w-0 flex-1 flex-col">
        <EmailVerificationBanner />
        <main className="flex flex-1 flex-col">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
