import { useId, type ReactNode } from 'react'
import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import type { UseQueryResult } from '@tanstack/react-query'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import Skeleton from '../../../components/ui/Skeleton'
import { cn } from '../../../utils/cn'

type OverviewSectionProps<T> = {
  title: string
  link: { to: string; label: string }
  query: UseQueryResult<T>
  // For "Couldn't load …" and the loading text, e.g. "your tasks"
  what: string
  children: (data: T) => ReactNode
  // Layout only
  className?: string
}

// One part of the overview with its own loading and error state
export default function OverviewSection<T>({
  title,
  link,
  query,
  what,
  children,
  className,
}: OverviewSectionProps<T>) {
  const headingId = useId()

  let content
  if (query.data !== undefined) {
    content = children(query.data)
  } else if (query.isError) {
    content = (
      <ErrorState
        title={`Couldn't load ${what}`}
        titleAs="h3"
        error={query.error}
        onRetry={query.refetch}
        isRetrying={query.isFetching}
      />
    )
  } else {
    content = (
      <div className="flex flex-col gap-3">
        <Loader label={`Loading ${what}`} className="sr-only" />
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-10 w-full rounded-card-sm" />
        ))}
      </div>
    )
  }

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        'flex min-w-0 flex-col gap-4 rounded-card border border-line-subtle bg-surface p-4 sm:p-6',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h2 id={headingId} className="text-h3 text-fg">
          {title}
        </h2>
        <Link
          to={link.to}
          className="inline-flex items-center gap-1.5 rounded-input text-body font-medium text-fg-brand underline-offset-4 hover:text-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary"
        >
          {link.label}
          <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
        </Link>
      </div>
      {content}
    </section>
  )
}
