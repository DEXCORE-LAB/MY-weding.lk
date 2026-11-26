import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import Button from './Button'
import { cn } from '../../utils/cn'

type EmptyStateAction = {
  label: string
  onClick: () => void
}

type EmptyStateProps = {
  icon: LucideIcon
  title: string
  description?: string
  action?: EmptyStateAction
  // Your own element (e.g. a Link); used instead of action
  actionSlot?: ReactNode
  titleAs?: 'h2' | 'h3'
  className?: string
}

// className is for layout only
export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  actionSlot,
  titleAs: Title = 'h2',
  className,
}: EmptyStateProps) {
  const actionContent =
    actionSlot ?? (action && <Button onClick={() => action.onClick()}>{action.label}</Button>)

  return (
    <div
      className={cn('flex flex-col items-center gap-4 px-4 py-12 text-center', className)}
    >
      <span className="flex size-14 items-center justify-center rounded-pill bg-soft text-fg-secondary">
        <Icon className="size-7" aria-hidden="true" />
      </span>
      <div className="flex max-w-sm flex-col gap-1">
        <Title className="text-h4 text-fg">{title}</Title>
        {description && <p className="text-body text-fg-secondary">{description}</p>}
      </div>
      {actionContent && <div className="mt-2">{actionContent}</div>}
    </div>
  )
}
