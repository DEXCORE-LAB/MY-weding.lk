import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import { cn } from '../../../utils/cn'
import { useOnWhiteAuthPage } from './whiteAuthPageContext'
import AuthCardHeader from './AuthCardHeader'

type AuthCardProps = {
  title: string
  // ReactNode so a page can bold part of it (e.g. the email on the code page)
  description: ReactNode
  children: ReactNode
  // Round badge above the title, e.g. a key on Forgot password
  icon?: LucideIcon
  // Line under the card, e.g. "Don't have an account? Register"
  footer?: ReactNode
  // Line above the title, e.g. a step label
  eyebrow?: ReactNode
}

// Centred card shared by the auth pages
export default function AuthCard({
  title,
  description,
  children,
  icon,
  footer,
  eyebrow,
}: AuthCardProps) {
  const onWhitePage = useOnWhiteAuthPage()

  return (
    <PageContainer className="flex flex-1 flex-col items-center justify-center py-10">
      <div
        className={cn(
          'w-full max-w-md rounded-card border border-line-subtle bg-surface p-6 sm:p-8',
          // The border is invisible on a white page: same soft shadow as the chooser cards
          onWhitePage && 'shadow-card dark:shadow-none',
        )}
      >
        <AuthCardHeader title={title} description={description} icon={icon} eyebrow={eyebrow} />
        {children}
      </div>
      {footer && <p className="mt-6 text-center text-body text-fg">{footer}</p>}
    </PageContainer>
  )
}
