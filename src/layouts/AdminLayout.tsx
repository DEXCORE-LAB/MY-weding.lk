import { Outlet } from 'react-router'
import { Images, LayoutDashboard, LifeBuoy, MessagesSquare, Store } from 'lucide-react'
import DashboardSidebar, { type SidebarLink } from '../components/layout/DashboardSidebar'
import { ROUTES } from '../constants/routes'
import { useForceLightTheme } from '../hooks/useTheme'

// Built pages only
const ADMIN_LINKS: SidebarLink[] = [
  { label: 'Overview', to: ROUTES.ADMIN, icon: LayoutDashboard, end: true },
  { label: 'Vendor approvals', to: ROUTES.ADMIN_VENDOR_APPROVALS, icon: Store },
  { label: 'Gallery reviews', to: ROUTES.ADMIN_GALLERY, icon: Images },
  { label: 'Forum moderation', to: ROUTES.ADMIN_FORUM, icon: MessagesSquare },
  { label: 'Support center', to: ROUTES.ADMIN_SUPPORT, icon: LifeBuoy },
]

function AdminProfileCard() {
  return (
    <div className="flex items-center gap-3 rounded-card-sm border border-line-subtle p-3">
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-soft text-button text-fg"
      >
        AD
      </span>
      <div>
        <p className="text-body font-semibold text-fg">Admin</p>
        <p className="text-small text-fg-secondary">Full access</p>
      </div>
    </div>
  )
}

// admin-theme (index.css): neutral greys instead of the purple tints
export default function AdminLayout() {
  useForceLightTheme()
  return (
    <div className="admin-theme min-h-svh bg-canvas md:flex">
      <DashboardSidebar label="Admin" links={ADMIN_LINKS} header={<AdminProfileCard />} />
      <main className="flex min-w-0 flex-1 flex-col">
        <Outlet />
      </main>
    </div>
  )
}
