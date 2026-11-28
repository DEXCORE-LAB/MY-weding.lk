import type { ReactNode } from 'react'
import PageContainer from '../../../components/layout/PageContainer'

type AuthCardProps = {
  title: string
  description: string
  children: ReactNode
  // Line under the card, e.g. "Don't have an account? Register"
  footer?: ReactNode
}

// Centred card shared by the login and register pages
export default function AuthCard({ title, description, children, footer }: AuthCardProps) {
  return (
    <PageContainer className="flex flex-1 flex-col items-center justify-center py-10">
      <div className="w-full max-w-md rounded-card border border-line-subtle bg-surface p-6 sm:p-8">
        <div className="mb-6 flex flex-col gap-1">
          <h1 className="text-h2 text-fg">{title}</h1>
          <p className="text-body text-fg-secondary">{description}</p>
        </div>
        {children}
      </div>
      {footer && <p className="mt-6 text-center text-body text-fg">{footer}</p>}
    </PageContainer>
  )
}
