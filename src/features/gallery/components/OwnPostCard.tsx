import { Eye, Pencil } from 'lucide-react'
import ButtonLink from '../../../components/ui/ButtonLink'
import { ROUTES } from '../../../constants/routes'
import type { CoupleGalleryPost } from '../types/coupleGallery'
import GalleryImage from './GalleryImage'
import PostStatus from './PostStatus'

// The couple's own post, pinned above the others. Renders nothing without a post
export default function OwnPostCard({ post }: { post: CoupleGalleryPost }) {
  const version = post.submission ?? post.published
  if (!version) return null

  return (
    <section
      aria-labelledby="own-post-heading"
      className="flex flex-col gap-5 rounded-card border border-line-default bg-surface p-4 shadow-card sm:flex-row sm:items-center sm:p-5 dark:shadow-none"
    >
      <GalleryImage
        src={version.photos[0]?.url ?? ''}
        alt="Your cover photo"
        className="aspect-4/3 w-full shrink-0 rounded-card-sm sm:w-56"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-label text-fg-brand uppercase">Your post</p>
          <h2 id="own-post-heading" className="text-h3 wrap-break-word text-fg">
            {version.brideName} &amp; {version.groomName}
          </h2>
        </div>
        <PostStatus post={post} />
        <div className="flex flex-wrap gap-3">
          <ButtonLink to={ROUTES.COUPLE_GALLERY_SHARE} leftIcon={<Pencil aria-hidden="true" />}>
            Manage your post
          </ButtonLink>
          {post.postId !== null && (
            <ButtonLink
              to={ROUTES.coupleGalleryPost(post.postId)}
              variant="outline"
              leftIcon={<Eye aria-hidden="true" />}
            >
              View public post
            </ButtonLink>
          )}
        </div>
      </div>
    </section>
  )
}
