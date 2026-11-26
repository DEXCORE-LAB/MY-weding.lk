import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import { X, type LucideIcon } from 'lucide-react'
import { cn } from '../../utils/cn'

type ModalSize = 'sm' | 'md' | 'lg'
type ModalVariant = 'default' | 'danger'

type ModalProps = {
  open: boolean
  onClose: () => void
  title: string
  children?: ReactNode
  description?: string
  icon?: LucideIcon
  // Only changes the icon tint
  variant?: ModalVariant
  // Buttons, shown on the right (full width side by side on mobile)
  footer?: ReactNode
  // Optional content on the left of the footer, e.g. a "Skip for now" link
  footerStart?: ReactNode
  size?: ModalSize
  // false = Esc, backdrop and × do nothing (e.g. while saving)
  dismissible?: boolean
}

const sizeClasses: Record<ModalSize, string> = {
  sm: 'sm:max-w-sm',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
}

const iconClasses: Record<ModalVariant, string> = {
  default: 'bg-soft text-fg-secondary',
  danger: 'bg-error-bg text-error',
}

// Shared by every open modal, so two modals don't unlock the page too early
let lockCount = 0
let savedOverflow = ''
let savedPaddingRight = ''

function lockScroll() {
  if (lockCount === 0) {
    const html = document.documentElement
    const scrollbarWidth = window.innerWidth - html.clientWidth
    savedOverflow = html.style.overflow
    savedPaddingRight = html.style.paddingRight
    html.style.overflow = 'hidden'
    // Stops the page jumping sideways when the scrollbar disappears
    if (scrollbarWidth > 0) html.style.paddingRight = `${scrollbarWidth}px`
  }
  lockCount += 1
}

function unlockScroll() {
  lockCount = Math.max(0, lockCount - 1)
  if (lockCount === 0) {
    document.documentElement.style.overflow = savedOverflow
    document.documentElement.style.paddingRight = savedPaddingRight
  }
}

export default function Modal({
  open,
  onClose,
  title,
  children,
  description,
  icon: Icon,
  variant = 'default',
  footer,
  footerStart,
  size = 'md',
  dismissible = true,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const pressedOnBackdrop = useRef(false)
  const titleId = useId()
  const descriptionId = useId()

  // Layout effect: open/close before paint, so the empty dialog never flashes
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || !open) return

    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    // StrictMode runs this twice; showModal() throws if it's already open
    if (!dialog.open) dialog.showModal()
    dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    lockScroll()

    return () => {
      unlockScroll()
      if (dialog.open) dialog.close()
      opener?.focus()
    }
  }, [open])

  // Chrome can skip the cancel event on a quick second Esc and close the dialog directly
  const handleNativeClose = () => {
    const dialog = dialogRef.current
    if (!dialog || dialog.open || !open) return
    if (dismissible) onClose()
    else dialog.showModal()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        // Esc: React decides when to close
        event.preventDefault()
        if (dismissible) onClose()
      }}
      onClose={handleNativeClose}
      // A click on the dialog itself (not its content) is a backdrop click
      onPointerDown={(event) => {
        pressedOnBackdrop.current = event.target === event.currentTarget
      }}
      onClick={(event) => {
        const onBackdrop = pressedOnBackdrop.current && event.target === event.currentTarget
        pressedOnBackdrop.current = false
        if (onBackdrop && dismissible) onClose()
      }}
      className={cn(
        // Mobile: bottom sheet. From sm: centred card
        'mx-0 mt-auto mb-0 w-full max-w-none max-h-11/12 overflow-hidden rounded-t-card bg-surface p-0 text-fg shadow-popup',
        'open:flex open:flex-col',
        'sm:m-auto sm:w-11/12 sm:rounded-card',
        // Brand tint in light; in dark a purple tint lightens the page, so darken it instead
        'backdrop:bg-primary/40 dark:backdrop:bg-canvas/80',
        sizeClasses[size],
      )}
    >
      {open && (
        <>
          <header className="flex items-start gap-3 px-5 pt-5 pb-3 sm:px-6 sm:pt-6">
            {Icon && (
              <span
                className={cn(
                  'flex size-10 shrink-0 items-center justify-center rounded-card-sm',
                  iconClasses[variant],
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
              </span>
            )}
            <div className="flex min-w-0 flex-1 flex-col gap-1 self-center">
              <h2 id={titleId} className="text-h3 text-fg">
                {title}
              </h2>
              {description && (
                <p id={descriptionId} className="text-body text-fg-secondary">
                  {description}
                </p>
              )}
            </div>
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              disabled={!dismissible}
              className="flex size-9 shrink-0 items-center justify-center rounded-pill border border-line-default text-fg-secondary hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X className="size-4.5" aria-hidden="true" />
            </button>
          </header>

          {children && (
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-2 text-body sm:px-6">
              {children}
            </div>
          )}

          {(footer || footerStart) && (
            <footer className="flex flex-col gap-3 px-5 pt-3 pb-5 sm:flex-row sm:items-center sm:px-6 sm:pb-6">
              {footerStart && <div className="text-body sm:mr-auto">{footerStart}</div>}
              {footer && (
                <div className="flex gap-3 *:flex-1 sm:ml-auto sm:*:flex-none">{footer}</div>
              )}
            </footer>
          )}
        </>
      )}
    </dialog>
  )
}
