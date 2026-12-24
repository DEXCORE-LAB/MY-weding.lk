import { CircleCheck, CircleX, Hourglass } from 'lucide-react'
import type { CoupleGalleryPost } from '../types/coupleGallery'
import { getCouplePostState } from '../utils/couplePost'

const STATES = {
  public: { icon: CircleCheck, iconClass: 'text-success', title: 'Your post is public' },
  waiting: { icon: Hourglass, iconClass: 'text-warning', title: 'Waiting for review' },
  rejected: { icon: CircleX, iconClass: 'text-error', title: 'Not approved' },
} as const

const NEW_VERSION_TITLES = {
  waiting: 'Your new version is waiting for review',
  rejected: 'Your new version was not approved',
}

// Where the couple's post stands, in words. Renders nothing without a post
export default function PostStatus({ post }: { post: CoupleGalleryPost }) {
  const state = getCouplePostState(post)
  if (state === 'none') return null

  const { icon: Icon, iconClass, title } = STATES[state]
  const isPublic = post.published !== null

  let description
  if (state === 'public') {
    description = 'Everyone can see it in the wedding gallery.'
  } else if (isPublic) {
    description = 'The old version stays public until an admin approves the new one.'
  } else if (state === 'waiting') {
    description = 'An admin checks every post first. Until then, only you can see it.'
  } else {
    description = 'Only you can see it. Change your post and send it again.'
  }

  return (
    <div className="flex items-start gap-3">
      <span className="flex h-6 shrink-0 items-center">
        <Icon className={`size-5 ${iconClass}`} aria-hidden="true" />
      </span>
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-body-lg font-semibold text-fg">
          {isPublic && state !== 'public' ? NEW_VERSION_TITLES[state] : title}
        </p>
        <p className="text-body text-fg-secondary">{description}</p>
        {state === 'rejected' && post.submission?.rejectReason && (
          <p className="mt-1 text-body wrap-break-word whitespace-pre-line text-fg">
            <span className="font-semibold">Reason: </span>
            {post.submission.rejectReason}
          </p>
        )}
      </div>
    </div>
  )
}
