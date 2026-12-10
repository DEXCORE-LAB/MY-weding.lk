import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'

type AuthCardProps = {
  title: string
  // ReactNode so a page can bold part of it (e.g. the email on the code page)
  description: ReactNode
  children: ReactNode
  // Round badge above the title, e.g. a key on Forgot password
  icon?: LucideIcon
  // Line under the card, e.g. "Don't have an account? Register"
  footer?: ReactNode
}

// Centred card shared by the auth pages
export default function AuthCard({
  title,
  description,
  children,
  icon: Icon,
  footer,
}: AuthCardProps) {
  return (
    <PageContainer className="flex flex-1 flex-col items-center justify-center py-10">
      <div className="w-full max-w-md rounded-card border border-line-subtle bg-surface p-6 sm:p-8">
        <div className="mb-6 flex flex-col gap-1">
          {Icon && (
            <span className="mb-3 flex size-12 items-center justify-center rounded-pill bg-secondary text-on-brand">
              <Icon className="size-6" aria-hidden="true" />
            </span>
          )}
          <h1 className="text-h2 text-fg">{title}</h1>
          <p className="text-body text-fg-secondary">{description}</p>
        </div>
        {children}
      </div>
      {footer && <p className="mt-6 text-center text-body text-fg">{footer}</p>}
    </PageContainer>
  )
}
