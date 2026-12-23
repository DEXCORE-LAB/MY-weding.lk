import { useLocation } from 'react-router'
import { ArrowBigDown, ArrowBigUp, LogIn } from 'lucide-react'
import Button from '../../../components/ui/Button'
import ButtonLink from '../../../components/ui/ButtonLink'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import { notify } from '../../../lib/notify'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { canPostInForum } from '../constants/forumPermissions'
import { useForumVote } from '../hooks/useForumVote'
import type { ForumVoteValue } from '../types/forum'

type ForumVoteButtonsProps = {
  postId: string
  voteScore: number
  myVote: ForumVoteValue | null
  // The post was deleted before the vote was sent
  onPostGone: () => void
}

function Score({ value }: { value: number }) {
  return (
    <p className="min-w-8 text-center text-body font-semibold text-fg" aria-live="polite">
      <span className="sr-only">Vote score </span>
      {value}
    </p>
  )
}

// Up/down on the thread page; clicking your current vote again removes it
export default function ForumVoteButtons({
  postId,
  voteScore,
  myVote,
  onPostGone,
}: ForumVoteButtonsProps) {
  const { user } = useAuth()
  const location = useLocation()
  const vote = useForumVote(postId)

  if (!user) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <Score value={voteScore} />
        <ButtonLink
          to={ROUTES.loginWithRedirect(location.pathname + location.search)}
          variant="outline"
          leftIcon={<LogIn aria-hidden="true" />}
        >
          Log in to vote
        </ButtonLink>
      </div>
    )
  }

  // Admins see the score only
  if (!canPostInForum(user.role)) return <Score value={voteScore} />

  const send = (value: ForumVoteValue) => {
    const next = myVote === value ? null : value
    vote.mutate(next, {
      onSuccess: () => notify.success(next === null ? 'Vote removed' : 'Vote saved'),
      onError: (error) => {
        if (getErrorStatus(error) === 404) onPostGone()
        else notify.error(error, "Couldn't save your vote. Please try again.")
      },
    })
  }

  return (
    <div className="flex items-center gap-2" role="group" aria-label="Vote on this post">
      <Button
        iconOnly
        variant={myVote === 1 ? 'primary' : 'outline'}
        aria-label="Upvote"
        aria-pressed={myVote === 1}
        disabled={vote.isPending}
        onClick={() => send(1)}
      >
        <ArrowBigUp aria-hidden="true" />
      </Button>
      <Score value={voteScore} />
      <Button
        iconOnly
        variant={myVote === -1 ? 'primary' : 'outline'}
        aria-label="Downvote"
        aria-pressed={myVote === -1}
        disabled={vote.isPending}
        onClick={() => send(-1)}
      >
        <ArrowBigDown aria-hidden="true" />
      </Button>
    </div>
  )
}
