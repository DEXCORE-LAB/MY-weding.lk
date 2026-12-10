import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import AuthCardHeader from './AuthCardHeader'

type AuthSplitCardProps = {
  title: string
  description: ReactNode
  children: ReactNode
  icon?: LucideIcon
  footer?: ReactNode
  // Imported photo URL. Decorative (alt=""): the page says everything without it
  image: string
}

// AuthCard with a photo beside the form from lg up (SMW-93). Below lg it looks exactly like
// AuthCard: the form keeps the same width on both sides of the breakpoint
export default function AuthSplitCard({
  title,
  description,
  children,
  icon,
  footer,
  image,
}: AuthSplitCardProps) {
  return (
    <PageContainer className="flex flex-1 flex-col items-center justify-center py-10">
      <div className="flex w-full max-w-md overflow-hidden rounded-card border border-line-subtle bg-surface lg:max-w-4xl">
        {/* Absolute, so the tall photo is cropped to the form's height instead of
            stretching the card */}
        <div className="relative hidden w-1/2 shrink-0 lg:block">
          <img
            src={image}
            alt=""
            className="absolute inset-0 size-full object-cover"
            // Hidden below lg: lazy keeps phones from downloading it; on desktop it's on
            // screen, so it still loads right away
            loading="lazy"
            decoding="async"
          />
        </div>
        {/* min-h: a short view (e.g. one button) still shows a decent slice of photo */}
        <div className="flex min-w-0 flex-1 flex-col justify-center p-6 sm:p-8 lg:min-h-120 lg:p-10">
          <AuthCardHeader title={title} description={description} icon={icon} />
          {children}
        </div>
      </div>
      {footer && <p className="mt-6 text-center text-body text-fg">{footer}</p>}
    </PageContainer>
  )
}
