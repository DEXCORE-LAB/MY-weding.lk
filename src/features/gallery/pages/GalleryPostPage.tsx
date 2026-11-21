import { useParams } from 'react-router'

// Placeholder — Member 4 (M4-11)
export default function GalleryPostPage() {
  const { postId } = useParams()

  return (
    <section className="p-8">
      <h1 className="text-2xl font-semibold text-primary">Gallery Post</h1>
      <p className="mt-2 text-secondary">Coming soon</p>
      <p className="mt-2 text-tertiary">
        Post ID: <span className="font-medium text-accent">{postId}</span>
      </p>
    </section>
  )
}
