import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ChevronDown, CircleUser, LayoutDashboard, LogOut } from 'lucide-react'
import { ROUTES } from '../../constants/routes'
import { useAuth } from '../../hooks/useAuth'
import { notify } from '../../lib/notify'
import type { AuthUser } from '../../types/auth'
import { cn } from '../../utils/cn'
import Button from '../ui/Button'
import ButtonLink from '../ui/ButtonLink'

type UserMenuProps = {
  user: AuthUser
  // true = mobile panel: items listed inline instead of a dropdown
  inline?: boolean
}

const itemClasses = cn(
  'flex w-full items-center gap-2 rounded-input px-3 py-2 text-left text-body text-fg transition hover:bg-subtle',
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary',
  'disabled:cursor-wait disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-fg-secondary',
)

export default function UserMenu({ user, inline = false }: UserMenuProps) {
  const { logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const panelId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const dashboard = ROUTES.dashboardFor(user.role)

  // This component unmounts once logged out, so no state updates after logout()
  const handleLogout = async () => {
    setLoggingOut(true)
    await logout()
    notify.success('You have been logged out.')
  }

  useEffect(() => {
    if (!open) return

    const isOutside = (target: EventTarget | null) =>
      !rootRef.current?.contains(target as Node)
    const onPointerDown = (e: PointerEvent) => {
      if (isOutside(e.target)) setOpen(false)
    }
    // Tabbing out of the menu closes it
    const onFocusIn = (e: FocusEvent) => {
      if (isOutside(e.target)) setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  if (inline) {
    return (
      <>
        <p className="truncate px-1 text-body text-fg-secondary">
          Signed in as <span className="font-semibold text-fg">{user.fullName}</span>
        </p>
        <ButtonLink to={dashboard} variant="outline" fullWidth leftIcon={<LayoutDashboard />}>
          My dashboard
        </ButtonLink>
        <Button
          variant="secondary"
          fullWidth
          leftIcon={<LogOut />}
          isLoading={loggingOut}
          onClick={handleLogout}
        >
          Log out
        </Button>
      </>
    )
  }

  return (
    <div ref={rootRef} className="relative">
      <Button
        ref={buttonRef}
        variant="secondary"
        leftIcon={<CircleUser />}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="max-w-40 truncate">{user.fullName}</span>
        <ChevronDown aria-hidden="true" className={cn('transition', open && 'rotate-180')} />
      </Button>

      <div
        id={panelId}
        hidden={!open}
        className="absolute top-full right-0 z-50 mt-2 w-64 rounded-card-sm border border-line-subtle bg-surface p-2 shadow-popup"
      >
        <div className="border-b border-line-subtle px-3 pt-1 pb-3">
          <p className="truncate text-body font-semibold text-fg">{user.fullName}</p>
          <p className="truncate text-small text-fg-secondary">{user.email}</p>
        </div>
        <ul className="flex flex-col gap-1 pt-2">
          <li>
            <Link to={dashboard} onClick={() => setOpen(false)} className={itemClasses}>
              <LayoutDashboard aria-hidden="true" />
              My dashboard
            </Link>
          </li>
          <li>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              aria-busy={loggingOut || undefined}
              className={itemClasses}
            >
              <LogOut aria-hidden="true" />
              {loggingOut ? 'Logging out…' : 'Log out'}
            </button>
          </li>
        </ul>
      </div>
    </div>
  )
}
