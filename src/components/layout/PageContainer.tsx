import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../utils/cn'

type PageContainerProps = HTMLAttributes<HTMLElement> & {
  as?: 'div' | 'section' | 'header' | 'footer' | 'nav'
  children: ReactNode
}

// The one place for the page width; className is for layout only (no px-* or max-w-*)
export default function PageContainer({
  as: Tag = 'div',
  className,
  children,
  ...rest
}: PageContainerProps) {
  return (
    <Tag className={cn('mx-auto w-full max-w-6xl px-4 sm:px-6', className)} {...rest}>
      {children}
    </Tag>
  )
}
