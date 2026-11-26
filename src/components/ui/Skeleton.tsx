import { cn } from '../../utils/cn'

type SkeletonProps = {
  className?: string
}

// Set width, height and rounded-* with className; pair it with a Loader for screen readers
export default function Skeleton({ className }: SkeletonProps) {
  return <div aria-hidden="true" className={cn('bg-soft motion-safe:animate-pulse', className)} />
}
