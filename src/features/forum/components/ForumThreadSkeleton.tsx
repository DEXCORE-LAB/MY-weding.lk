import Skeleton from '../../../components/ui/Skeleton'

const cardClasses = 'flex flex-col gap-3 rounded-card border border-line-subtle bg-surface p-4 sm:p-6'

function AuthorSkeleton() {
  return (
    <div className="flex items-center gap-3">
      <Skeleton className="size-10 shrink-0 rounded-pill" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-32 rounded-pill" />
        <Skeleton className="h-3 w-24 rounded-pill" />
      </div>
    </div>
  )
}

// Same shape as the thread post; pair with a Loader for screen readers
export function ForumThreadSkeleton() {
  return (
    <div className={cardClasses} aria-hidden="true">
      <AuthorSkeleton />
      <Skeleton className="mt-1 h-7 w-3/4 rounded-pill" />
      <Skeleton className="h-4 w-full rounded-pill" />
      <Skeleton className="h-4 w-full rounded-pill" />
      <Skeleton className="h-4 w-2/3 rounded-pill" />
    </div>
  )
}

// One comment row
export function ForumCommentSkeleton() {
  return (
    <div className={cardClasses} aria-hidden="true">
      <AuthorSkeleton />
      <Skeleton className="h-4 w-full rounded-pill" />
      <Skeleton className="h-4 w-1/2 rounded-pill" />
    </div>
  )
}
