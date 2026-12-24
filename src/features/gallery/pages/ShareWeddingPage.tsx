import { useRef, useState } from 'react'
import { ArrowLeft, Eye, Pencil, Trash } from 'lucide-react'
import { Link } from 'react-router'
import PageContainer from '../../../components/layout/PageContainer'
import Button from '../../../components/ui/Button'
import ButtonLink from '../../../components/ui/ButtonLink'
import ConfirmModal from '../../../components/ui/ConfirmModal'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import { districtLabel } from '../../../constants/districts'
import { ROUTES } from '../../../constants/routes'
import { notify } from '../../../lib/notify'
import PhotoGrid from '../components/PhotoGrid'
import PostStatus from '../components/PostStatus'
import ShareBlocked from '../components/ShareBlocked'
import SharePostForm from '../components/SharePostForm'
import StyleChip from '../components/StyleChip'
import { useCouplePost } from '../hooks/useCouplePost'
import { useDeletePost } from '../hooks/useDeletePost'
import type { CoupleGalleryPost, CouplePostVersion } from '../types/coupleGallery'
import { getCouplePostState } from '../utils/couplePost'
import { formatWeddingDate } from '../utils/formatWeddingDate'

const cardClasses = 'rounded-card border border-line-subtle bg-surface p-4 sm:p-6'

function VersionPreview({ version }: { version: CouplePostVersion }) {
  const { brideName, groomName, weddingDate, district, style, story, photos } = version

  return (
    <section
      aria-labelledby="version-heading"
      className={`${cardClasses} grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start`}
    >
      <PhotoGrid
        photoUrls={photos.map((photo) => photo.url)}
        brideName={brideName}
        groomName={groomName}
      />
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-col gap-2">
          <p className="text-label text-fg-brand uppercase">
            {version.status === 'APPROVED' ? 'Public version' : 'Version you sent'}
          </p>
          <h2 id="version-heading" className="text-h3 wrap-break-word text-fg">
            {brideName} &amp; {groomName}
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-body text-fg-secondary">
              {districtLabel(district)} ·{' '}
              <time dateTime={weddingDate}>{formatWeddingDate(weddingDate)}</time>
            </p>
            <StyleChip style={style} />
          </div>
        </div>
        <p className="text-body-lg wrap-break-word whitespace-pre-line text-fg">{story}</p>
      </div>
    </section>
  )
}

function ManagePost({ post, onEdit }: { post: CoupleGalleryPost; onEdit: () => void }) {
  const [isDeleting, setIsDeleting] = useState(false)
  const deletePost = useDeletePost()
  const version = post.submission ?? post.published

  return (
    <>
      <section aria-label="Post status" className={`${cardClasses} flex flex-col gap-5`}>
        <PostStatus post={post} />
        <div className="flex flex-wrap gap-3">
          {post.canPost && (
            <Button leftIcon={<Pencil aria-hidden="true" />} onClick={onEdit}>
              Edit post
            </Button>
          )}
          {post.postId !== null && (
            <ButtonLink
              to={ROUTES.coupleGalleryPost(post.postId)}
              variant="outline"
              leftIcon={<Eye aria-hidden="true" />}
            >
              View public post
            </ButtonLink>
          )}
          <Button
            variant="danger"
            leftIcon={<Trash aria-hidden="true" />}
            onClick={() => setIsDeleting(true)}
          >
            Delete post
          </Button>
        </div>
      </section>

      {/* E.g. the booking was cancelled: the post stays, but it can't be edited */}
      {!post.canPost && (
        <div className={cardClasses}>
          <p className="text-center text-body text-fg-secondary">You can't edit your post now.</p>
          <ShareBlocked reason={post.blockedReason} />
        </div>
      )}

      {version && <VersionPreview version={version} />}

      <ConfirmModal
        open={isDeleting}
        onClose={() => setIsDeleting(false)}
        variant="danger"
        title="Delete your post?"
        message={
          post.published
            ? "Your post leaves the gallery at once, and all its photos are deleted. This can't be undone."
            : "Your post and all its photos are deleted. This can't be undone."
        }
        confirmLabel="Delete post"
        cancelLabel="Keep post"
        onConfirm={async () => {
          await deletePost.mutateAsync()
          notify.success('Your post was deleted')
        }}
      />
    </>
  )
}

// /couple/gallery/share (SMW-137): create, edit, follow and delete the couple's one post
export default function ShareWeddingPage() {
  const couplePost = useCouplePost()
  const { data: post } = couplePost
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [openedAt] = useState(() => Date.now())
  // The form starts from this data, so an old copy could undo a newer edit
  const isFresh = couplePost.dataUpdatedAt >= openedAt

  const closeForm = () => {
    setIsEditing(false)
    headingRef.current?.focus()
  }

  const handleSaved = () => {
    notify.success('Sent for review. An admin checks your post before it becomes public.')
    closeForm()
  }

  let content
  if (post && isFresh) {
    const hasPost = getCouplePostState(post) !== 'none'
    if (!hasPost && !post.canPost) {
      content = (
        <div className={cardClasses}>
          <ShareBlocked reason={post.blockedReason} />
        </div>
      )
    } else if (!hasPost || isEditing) {
      content = (
        <SharePostForm
          post={post}
          onRefresh={async () => (await couplePost.refetch()).data}
          onSaved={handleSaved}
          onCancel={hasPost ? closeForm : undefined}
        />
      )
    } else {
      content = <ManagePost post={post} onEdit={() => setIsEditing(true)} />
    }
  } else if (couplePost.isError) {
    content = (
      <ErrorState
        title="Couldn't load your post"
        error={couplePost.error}
        onRetry={couplePost.refetch}
        isRetrying={couplePost.isFetching}
      />
    )
  } else {
    content = <Loader centered size="lg" label="Loading your post…" showLabel />
  }

  return (
    <PageContainer className="flex flex-col gap-6 py-8 sm:py-10">
      <title>Share your wedding – Start My Wedding</title>
      <Link
        to={ROUTES.COUPLE_GALLERY}
        className="inline-flex items-center gap-1.5 self-start text-body font-medium text-fg-brand underline-offset-4 hover:text-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to gallery
      </Link>
      <header className="flex flex-col gap-1">
        <h1 ref={headingRef} tabIndex={-1} className="text-h2 text-fg outline-none sm:text-h1">
          Share your wedding
        </h1>
        <p className="text-body-lg text-fg-secondary">
          Show other couples your day. You can have one post, and edit it whenever you like.
        </p>
      </header>
      {content}
    </PageContainer>
  )
}
