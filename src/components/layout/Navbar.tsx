import { useEffect, useId, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { Menu, X } from 'lucide-react'
import { ROUTES } from '../../constants/routes'
import Button from '../ui/Button'
import ButtonLink from '../ui/ButtonLink'
import ThemeToggle from './ThemeToggle'
import PageContainer from './PageContainer'
import UserMenu from './UserMenu'
import { useAuth } from '../../hooks/useAuth'
import { cn } from '../../utils/cn'

const NAV_LINKS = [
  { to: ROUTES.HOME, label: 'Home', end: true },
  { to: ROUTES.VENDORS, label: 'Vendors' },
  { to: ROUTES.GALLERY, label: 'Gallery' },
  { to: ROUTES.FORUM, label: 'Forum' },
  { to: ROUTES.ABOUT, label: 'About us' },
  { to: ROUTES.CONTACT, label: 'Contact' },
]

// Same as Tailwind's lg breakpoint: below it the full menu is wider than the screen (SMW-155)
const DESKTOP_QUERY = '(min-width: 64rem)'

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary'

// Nav text links: underline on hover and keyboard focus (next to the focus ring)
const linkUnderline = 'underline-offset-4 hover:underline focus-visible:underline'

function AuthButtons({ fullWidth = false }: { fullWidth?: boolean }) {
  const { user } = useAuth()
  // Logged in: name + menu (inline in the mobile panel)
  if (user) return <UserMenu user={user} inline={fullWidth} />

  return (
    <>
      <ButtonLink to={ROUTES.LOGIN} variant="outline" fullWidth={fullWidth}>
        Login
      </ButtonLink>
      {/* Role chooser: couple or vendor */}
      <ButtonLink to={ROUTES.REGISTER} variant="gradient" fullWidth={fullWidth}>
        Start planning
      </ButtonLink>
    </>
  )
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuId = useId()
  const headerRef = useRef<HTMLElement>(null)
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
    panelRef.current?.querySelector('a')?.focus()

    const closeAndFocusButton = () => {
      setMenuOpen(false)
      menuButtonRef.current?.focus()
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAndFocusButton()
    }
    // Tabbing out of the header closes the menu
    const onFocusIn = (e: FocusEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setMenuOpen(false)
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

  return (
    <header ref={headerRef} className="sticky top-0 z-40 border-b border-line-subtle bg-surface">
      <PageContainer className="flex h-16 items-center justify-between gap-4">
        <Link
          to={ROUTES.HOME}
          // Same size as the dashboard sidebar; bigger only when the full menu fits next to it
          className={cn(
            'font-script text-h2 font-normal leading-none whitespace-nowrap text-fg-accent xl:text-h1',
            focusRing,
          )}
        >
          Start My Wedding
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-6">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    cn(
                      'block border-b-2 py-1 text-body font-medium transition',
                      focusRing,
                      // Underline only on the other links: the active one already has its bar
                      isActive
                        ? 'border-line-secondary text-fg'
                        : cn('border-transparent text-fg-brand hover:text-fg', linkUnderline),
                    )
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <div className="hidden items-center gap-2 lg:flex">
            <AuthButtons />
          </div>
          <Button
            ref={menuButtonRef}
            variant="secondary"
            iconOnly
            aria-label="Menu"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            onClick={() => setMenuOpen((open) => !open)}
            className="lg:hidden"
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </Button>
        </div>
      </PageContainer>

      {/* Mobile menu */}
      {menuOpen && (
        <div
          aria-hidden="true"
          onClick={closeMenu}
          className="fixed inset-x-0 top-16 bottom-0 bg-canvas/80 backdrop-blur-sm lg:hidden"
        />
      )}
      <div
        ref={panelRef}
        id={menuId}
        hidden={!menuOpen}
        className="absolute inset-x-0 top-full border-b border-line-subtle bg-surface shadow-popup lg:hidden"
      >
        <PageContainer as="nav" aria-label="Main" className="py-4">
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.end}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    cn(
                      'block rounded-input border-l-4 px-4 py-3 text-body-lg transition',
                      focusRing,
                      isActive
                        ? 'border-line-secondary bg-subtle font-semibold text-fg'
                        : cn(
                            'border-transparent text-fg-brand hover:bg-subtle hover:text-fg',
                            linkUnderline,
                          ),
                    )
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-col gap-2 border-t border-line-subtle pt-4">
            <AuthButtons fullWidth />
          </div>
        </PageContainer>
      </div>
    </header>
  )
}
