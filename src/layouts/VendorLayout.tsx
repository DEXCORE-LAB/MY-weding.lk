import { Outlet } from 'react-router'
import { BadgeCheck, CalendarCheck, LayoutDashboard, LifeBuoy, Package, Store } from 'lucide-react'
import DashboardSidebar, { type SidebarLink } from '../components/layout/DashboardSidebar'
import EmailVerificationBanner from '../components/layout/EmailVerificationBanner'
import ThemeToggle from '../components/layout/ThemeToggle'
import Skeleton from '../components/ui/Skeleton'
import { ROUTES } from '../constants/routes'
import { useVendorMe } from '../features/vendors/hooks/useVendorMe'

// Built pages only. Support stays last
const VENDOR_LINKS: SidebarLink[] = [
  // end: only highlighted on /vendor itself (SMW-149)
  { label: 'Overview', to: ROUTES.VENDOR, icon: LayoutDashboard, end: true },
  { label: 'Business profile', to: ROUTES.VENDOR_BUSINESS_PROFILE, icon: Store },
  { label: 'Packages', to: ROUTES.VENDOR_PACKAGES, icon: Package },
  { label: 'Bookings', to: ROUTES.VENDOR_BOOKINGS, icon: CalendarCheck },
  { label: 'Support', to: ROUTES.VENDOR_SUPPORT, icon: LifeBuoy },
]

// "Verified vendor" only with verifiedDocument, the badge rule from SMW-98 (LP, SMW-150).
// Others get just the name, centred next to the icon
function VendorHeaderCard({ businessName, verified }: { businessName?: string; verified: boolean }) {
  return (
    // Same shape as the admin card: icon left, label on top, name below (Figma)
    <div className="flex items-center gap-3 rounded-card-sm border border-line-subtle p-3">
      {businessName === undefined ? (
        <>
          <Skeleton className="size-10 shrink-0 rounded-pill" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Skeleton className="h-3 w-1/2 rounded-pill" />
            <Skeleton className="h-4 w-3/4 rounded-pill" />
          </div>
        </>
      ) : (
        <>
          <span
            aria-hidden="true"
            className={
              verified
                ? 'flex size-10 shrink-0 items-center justify-center rounded-pill bg-success-bg'
                : 'flex size-10 shrink-0 items-center justify-center rounded-pill bg-soft'
            }
          >
            {verified ? (
              <BadgeCheck className="size-5 text-success" />
            ) : (
              <Store className="size-5 text-fg-brand" />
            )}
          </span>
          <div className="min-w-0">
            {verified && <p className="text-small text-fg-secondary">Verified vendor</p>}
            <p className="truncate text-body font-semibold text-fg" title={businessName}>
              {businessName}
            </p>
          </div>
        </>
      )}
    </div>
  )
}

export default function VendorLayout() {
  const me = useVendorMe()
  // No card when the call fails; the pages show their own error states
  const header = me.isError ? undefined : <VendorHeaderCard businessName={me.data?.businessName} verified={me.data?.verifiedDocument === true} />

  return (
    <div className="min-h-svh md:flex">
      <DashboardSidebar
        label="Vendor"
        links={VENDOR_LINKS}
        header={header}
        footer={<ThemeToggle />}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <EmailVerificationBanner />
        <main className="flex flex-1 flex-col">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
