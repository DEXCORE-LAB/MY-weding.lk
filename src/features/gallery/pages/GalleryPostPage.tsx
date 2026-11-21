import { useParams } from 'react-router'

// Placeholder — Member 4 (M4-11)
export default function GalleryPostPage() {
  const { postId } = useParams()

  return (
    <section className="p-8">
      <h1 className="text-h2 font-semibold text-fg">Gallery Post</h1>
      <p className="mt-2 text-fg-secondary">Coming soon</p>
      <p className="mt-2 text-fg-tertiary">
        Post ID: <span className="font-medium text-fg-accent">{postId}</span>
      </p>
    </section>
  )
}
