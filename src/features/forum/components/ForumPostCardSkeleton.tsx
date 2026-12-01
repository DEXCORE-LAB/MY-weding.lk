import Skeleton from '../../../components/ui/Skeleton'

// Same shape as ForumPostCard; the page adds a hidden Loader for screen readers
export default function ForumPostCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full flex-col gap-3 rounded-card border border-line-subtle bg-surface p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="flex items-center gap-3">
          <Skeleton className="size-10 shrink-0 rounded-pill" />
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-3.5 w-32 rounded-pill" />
            <Skeleton className="h-3 w-24 rounded-pill" />
          </div>
        </div>
        <Skeleton className="h-6 w-28 rounded-pill" />
      </div>
      <Skeleton className="h-5 w-3/4 rounded-pill" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-3.5 w-full rounded-pill" />
        <Skeleton className="h-3.5 w-full rounded-pill" />
        <Skeleton className="h-3.5 w-2/3 rounded-pill" />
      </div>
      <div className="mt-auto flex items-center justify-between gap-4 pt-1">
        <Skeleton className="h-7 w-16 rounded-pill" />
        <Skeleton className="h-7 w-16 rounded-pill" />
      </div>
    </div>
  )
}
