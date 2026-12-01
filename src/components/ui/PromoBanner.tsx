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

// Gradient banner (Figma "Page banner"); className is for layout only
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
        'relative overflow-hidden rounded-card-lg border border-line-subtle bg-linear-to-r from-primary to-secondary p-6 text-on-brand sm:px-10 sm:py-8 lg:px-12 lg:py-10',
        className,
      )}
    >
      {/* Circles stay in the padding or right of the text, so they never lower text contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-10 size-28 rounded-pill bg-tertiary/50 lg:hidden"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-36 right-0 hidden size-96 rounded-pill bg-tertiary/50 lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-10 hidden size-40 rounded-pill bg-tertiary/50 sm:block"
      />

      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
        <div className="flex max-w-lg flex-col items-start gap-1">
          {eyebrow && (
            <p className="mb-1 rounded-pill bg-secondary px-3 py-1 text-label text-on-brand uppercase">
              {eyebrow}
            </p>
          )}
          <Heading id={titleId} className="text-h2 text-on-brand sm:text-h1">
            {title}
          </Heading>
          {description && <p className="text-body-lg text-on-brand">{description}</p>}
        </div>

        {actionContent && (
          // The button's own focus ring is purple and vanishes on the gradient; add a white one.
          // empty:hidden = an actionSlot that renders nothing leaves no gap
          <span className="inline-flex shrink-0 self-start rounded-pill empty:hidden has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-on-brand sm:self-end">
            {actionContent}
          </span>
        )}
      </div>
    </Root>
  )
}
