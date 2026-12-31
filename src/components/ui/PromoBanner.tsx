import { useId, type ReactNode } from 'react'
import type { To } from 'react-router'
import type { LucideIcon } from 'lucide-react'
import ButtonLink from './ButtonLink'
import { cn } from '../../utils/cn'

type PromoBannerAction = {
  label: string
  to: To
  icon?: LucideIcon
}

type PromoBannerProps = {
  eyebrow?: string
  title: string
  description?: string
  action?: PromoBannerAction
  // Your own element instead of action (wins over action)
  actionSlot?: ReactNode
  // h1 = the banner is the page header (renders a <header>); h2 = side promo (<aside>)
  titleAs?: 'h1' | 'h2'
  className?: string
}

// Gradient page banner (SMW-157), the same on every page; className is for layout only
export default function PromoBanner({
  eyebrow,
  title,
  description,
  action,
  actionSlot,
  titleAs: Heading = 'h2',
  className,
}: PromoBannerProps) {
  const titleId = useId()
  const isPageHeader = Heading === 'h1'
  const Root = isPageHeader ? 'header' : 'aside'
  const ActionIcon = action?.icon
  const actionContent =
    actionSlot ??
    (action && (
      <ButtonLink
        to={action.to}
        variant="secondary"
        leftIcon={ActionIcon && <ActionIcon aria-hidden="true" />}
      >
        {action.label}
      </ButtonLink>
    ))

  return (
    <Root
      aria-labelledby={isPageHeader ? undefined : titleId}
      className={cn(
        'relative isolate overflow-hidden rounded-card-lg border border-line-subtle bg-linear-to-r from-primary to-secondary p-4 text-on-brand min-[375px]:p-6 sm:px-10 sm:py-8 lg:px-12 lg:py-10',
        className,
      )}
    >
      {/* Fixed bubbles, the same on every page and screen size. Their colour keeps white
          text >= 4.5:1 (light: tertiary/50; dark: primary/60, and tertiary/40 bottom-left,
          where the gradient is primary and primary/60 can't be seen), so text may sit over them. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 -right-12 size-32 rounded-pill bg-tertiary/50 dark:bg-primary/60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-12 -left-12 size-24 rounded-pill bg-tertiary/50 dark:bg-tertiary/40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-1/4 -bottom-8 size-16 rounded-pill bg-tertiary/50 dark:bg-primary/60"
      />
      {/* Soft gold corner: fades out within 48px, over the top-right bubble only */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-20 size-40 rounded-pill bg-radial from-accent/40 to-transparent to-60%"
      />

      <div className="relative flex flex-col gap-4 min-[375px]:gap-5 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
        <div className="flex max-w-lg min-w-0 flex-col items-start gap-1">
          {eyebrow && (
            // One line; cut with "…" when it doesn't fit. White in both themes, so primary text
            <p className="mb-1 max-w-full truncate rounded-pill bg-on-brand px-2.5 py-0.5 text-label text-primary uppercase min-[375px]:px-3 min-[375px]:py-1">
              {eyebrow}
            </p>
          )}
          <Heading
            id={titleId}
            className="max-w-full text-h3 break-words text-on-brand min-[375px]:text-h2 sm:text-h1"
          >
            {title}
          </Heading>
          {description && (
            <p className="max-w-full text-body break-words text-on-brand min-[375px]:text-body-lg">
              {description}
            </p>
          )}
        </div>

        {actionContent && (
          // White buttons in both themes, whatever variant the page passes. Phones: full width,
          // 44px (48px from 375px) so they're easy to tap; from sm the normal 36px button.
          // The buttons' purple focus outline vanishes on the gradient, so it turns white.
          // empty:hidden = an actionSlot that renders nothing leaves no gap
          <div className="flex shrink-0 flex-col gap-3 empty:hidden sm:flex-row sm:flex-wrap sm:justify-end sm:self-end [&>:is(a,button)]:h-11 [&>:is(a,button)]:w-full [&>:is(a,button)]:border-on-brand [&>:is(a,button)]:bg-on-brand [&>:is(a,button)]:text-button [&>:is(a,button)]:font-medium [&>:is(a,button)]:text-primary [&>:is(a,button)]:focus-visible:outline-on-brand [&>:is(a,button):not(:disabled):hover]:bg-on-brand-soft min-[375px]:[&>:is(a,button)]:h-12 min-[375px]:[&>:is(a,button)]:text-body sm:[&>:is(a,button)]:h-9 sm:[&>:is(a,button)]:w-auto sm:[&>:is(a,button)]:text-button">
            {actionContent}
          </div>
        )}
      </div>
    </Root>
  )
}
