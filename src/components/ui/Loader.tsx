import { LoaderCircle } from 'lucide-react'
import { cn } from '../../utils/cn'

type LoaderSize = 'sm' | 'md' | 'lg'

type LoaderProps = {
  size?: LoaderSize
  label?: string
  showLabel?: boolean
  centered?: boolean
  className?: string
}

// sm matches the spinner inside Button
const sizeClasses: Record<LoaderSize, { icon: string; text: string }> = {
  sm: { icon: 'size-3.5', text: 'text-small' },
  md: { icon: 'size-6', text: 'text-body' },
  lg: { icon: 'size-10', text: 'text-body-lg' },
}

// className is for layout only
export default function Loader({
  size = 'md',
  label = 'Loading…',
  showLabel = false,
  centered = false,
  className,
}: LoaderProps) {
  const { icon, text } = sizeClasses[size]

  return (
    <div
      role="status"
      className={cn(
        'flex items-center gap-2 text-fg-secondary',
        // Fills a section or page and centres the spinner
        centered && 'w-full grow flex-col justify-center py-12',
        className,
      )}
    >
      <LoaderCircle className={cn('shrink-0 motion-safe:animate-spin', icon)} aria-hidden="true" />
      <span className={showLabel ? text : 'sr-only'}>{label}</span>
    </div>
  )
}
