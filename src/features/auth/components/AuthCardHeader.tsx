import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

type AuthCardHeaderProps = {
  title: string
  description: ReactNode
  icon?: LucideIcon
}

// Icon badge + h1 + description, shared by AuthCard and AuthSplitCard
export default function AuthCardHeader({ title, description, icon: Icon }: AuthCardHeaderProps) {
  return (
    <div className="mb-6 flex flex-col gap-1">
      {Icon && (
        <span className="mb-3 flex size-12 items-center justify-center rounded-pill bg-secondary text-on-brand">
          <Icon className="size-6" aria-hidden="true" />
        </span>
      )}
      <h1 className="text-h2 text-fg">{title}</h1>
      <p className="text-body text-fg-secondary">{description}</p>
    </div>
  )
}
