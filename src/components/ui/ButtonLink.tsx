import type { ComponentProps } from 'react'
import { Link, type To } from 'react-router'
import { cn } from '../../utils/cn'
import { buttonClasses, type ButtonShapeProps, type ButtonVariant } from './buttonStyles'

// Internal links use `to` (ROUTES), external links use `href` and open in a new tab
type LinkTarget = { to: To; href?: never } | { href: string; to?: never }

type ButtonLinkProps = Omit<ComponentProps<'a'>, 'href'> &
  ButtonShapeProps &
  LinkTarget & {
    variant?: ButtonVariant
  }

export default function ButtonLink({
  to,
  href,
  variant = 'primary',
  fullWidth = false,
  iconOnly = false,
  leftIcon,
  className,
  children,
  ...props
}: ButtonLinkProps) {
  const classes = cn(buttonClasses({ variant, fullWidth, iconOnly }), className)
  const content = iconOnly ? (
    children
  ) : (
    <>
      {leftIcon}
      {children}
    </>
  )

  if (to !== undefined) {
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    )
  }

  return (
    <a {...props} href={href} target="_blank" rel="noopener noreferrer" className={classes}>
      {content}
      {!iconOnly && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  )
}
