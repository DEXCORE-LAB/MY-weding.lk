import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { LogOut, Menu, X, type LucideIcon } from 'lucide-react'
import { ROUTES } from '../../constants/routes'
import { useAuth } from '../../hooks/useAuth'
import { notify } from '../../lib/notify'
import { cn } from '../../utils/cn'
import Button from '../ui/Button'

export type SidebarLink = {
  label: string
  // A path from ROUTES
  to: string
  icon: LucideIcon
  // Only exact matches count (use it for a dashboard home like /couple)
  end?: boolean
}

type DashboardSidebarProps = {
  // Name of the nav for screen readers, e.g. "Vendor"
  label: string
  links: readonly SidebarLink[]
  // Optional, e.g. a profile card under the logo
  header?: ReactNode
  // Optional, shown next to Log out, e.g. <ThemeToggle />
  footer?: ReactNode
}

// Same as Tailwind's md breakpoint
const DESKTOP_QUERY = '(min-width: 48rem)'

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary'

// Size comes from the caller: smaller in the desktop column so it fits with even space
function Logo({ className }: { className: string }) {
  return (
    <Link
      to={ROUTES.HOME}
      className={cn(
        'font-script font-normal leading-none whitespace-nowrap text-fg-accent',
        className,
        focusRing,
      )}
    >
      Start My Wedding
    </Link>
  )
}

// Shared dashboard sidebar (SMW-117). Left column from md up, top bar + menu on phones
export default function DashboardSidebar({ label, links, header, footer }: DashboardSidebarProps) {
  const { logout } = useAuth()
  const [loggingOut, setLoggingOut] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const panelId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  // Close the menu when the page changes (also covers the back button)
  const { pathname } = useLocation()
  const [lastPathname, setLastPathname] = useState(pathname)
  if (pathname !== lastPathname) {
    setLastPathname(pathname)
    setMenuOpen(false)
  }

  useEffect(() => {
    if (!menuOpen) return

    const root = document.documentElement
    root.classList.add('overflow-hidden')
    // First menu link, not the logo or a link inside the header slot
    panelRef.current?.querySelector<HTMLAnchorElement>('nav a')?.focus()

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setMenuOpen(false)
      menuButtonRef.current?.focus()
    }
    // Tabbing out of the sidebar closes the menu
    const onFocusIn = (e: FocusEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setMenuOpen(false)
    }
    const desktop = window.matchMedia(DESKTOP_QUERY)
    const onResize = () => {
      if (desktop.matches) setMenuOpen(false)
    }

    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('focusin', onFocusIn)
    desktop.addEventListener('change', onResize)
    return () => {
      root.classList.remove('overflow-hidden')
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('focusin', onFocusIn)
      desktop.removeEventListener('change', onResize)
    }
  }, [menuOpen])

  const closeMenu = () => setMenuOpen(false)

  // The guard sends us to login once logged out, so no state updates after this
  const handleLogout = async () => {
    setLoggingOut(true)
    await logout()
    notify.success('You have been logged out.')
  }

  return (
    // Sticky on both sizes: the top bar on phones, the full-height column from md up
    <div
      ref={rootRef}
      className="sticky top-0 z-40 md:h-svh md:w-64 md:shrink-0 md:self-start"
    >
      {/* Phone top bar: full width, logo same size as the desktop column so it fits at 320px (SMW-147) */}
      <div className="flex h-16 w-full items-center justify-between gap-4 border-b border-line-subtle bg-surface px-4 md:hidden">
        <Logo className="min-w-0 text-h2" />
        <Button
          ref={menuButtonRef}
          variant="secondary"
          iconOnly
          aria-label="Menu"
          aria-expanded={menuOpen}
          aria-controls={panelId}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </Button>
      </div>

      {menuOpen && (
        <div
          aria-hidden="true"
          onClick={closeMenu}
          className="fixed inset-x-0 top-16 bottom-0 bg-canvas/80 backdrop-blur-sm md:hidden"
        />
      )}

      {/* Phone: drawer under the top bar, only while open. md up: always shown */}
      <div
        ref={panelRef}
        id={panelId}
        className={cn(
          'flex-col bg-surface',
          menuOpen
            ? 'fixed top-16 bottom-0 left-0 flex w-full max-w-xs border-r border-line-subtle shadow-popup'
            : 'hidden',
          'md:static md:flex md:h-full md:w-auto md:max-w-none md:border-r md:border-line-subtle md:shadow-none',
        )}
      >
        <div className="hidden h-16 shrink-0 items-center justify-center px-4 md:flex">
          <Logo className="text-h2" />
        </div>

        {header ? <div className="shrink-0 px-3 pt-4">{header}</div> : null}

        {/* Only the links scroll, so Log out stays reachable on short screens */}
        <nav aria-label={label} className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
          <ul className="flex flex-col gap-1">
            {links.map(({ label: linkLabel, to, icon: Icon, end }) => (
              <li key={to}>
                {/* NavLink adds aria-current="page" when active, also on pages under it */}
                <NavLink
                  to={to}
                  end={end}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-input border-l-4 px-3 py-2.5 text-body transition',
                      focusRing,
                      isActive
                        ? 'border-line-secondary bg-subtle font-semibold text-fg'
                        : 'border-transparent font-medium text-fg-brand hover:bg-subtle hover:text-fg',
                    )
                  }
                >
                  <Icon className="size-5 shrink-0" aria-hidden="true" />
                  {linkLabel}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-2 border-t border-line-subtle p-4">
          {footer}
          <Button
            variant="danger"
            leftIcon={<LogOut />}
            isLoading={loggingOut}
            onClick={handleLogout}
            className="flex-1"
          >
            Log out
          </Button>
        </div>
      </div>
    </div>
  )
}
