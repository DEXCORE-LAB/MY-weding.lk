import type { ReactNode } from 'react'
import { ArrowBigUp, MessageSquare } from 'lucide-react'
import { cn } from '../../../utils/cn'

const pillClasses =
  'flex h-7 items-center gap-1.5 rounded-pill bg-subtle px-3 text-small font-medium text-fg'

type ForumPostStatsProps = {
  voteScore: number
  replyCount: number
  // Replaces the score pill (the thread page puts the vote buttons here)
  votes?: ReactNode
  // Layout only
  className?: string
}

// Vote score and reply count
export default function ForumPostStats({
  voteScore,
  replyCount,
  votes,
  className,
}: ForumPostStatsProps) {
  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-4', className)}>
      {votes ?? (
        <p className={pillClasses}>
          <ArrowBigUp className="size-4 shrink-0" aria-hidden="true" />
          <span className="sr-only">Vote score</span>
          {voteScore}
        </p>
      )}
      <p className={pillClasses}>
        <MessageSquare className="size-3.5 shrink-0" aria-hidden="true" />
        {replyCount}
        <span className="sr-only">{replyCount === 1 ? 'reply' : 'replies'}</span>
      </p>
    </div>
  )
}
