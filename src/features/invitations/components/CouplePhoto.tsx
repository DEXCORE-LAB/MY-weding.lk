import { useState } from 'react'

type CouplePhotoProps = {
  brideName: string
  groomName: string
  imageUrl: string | null
}

const circleClasses = 'size-28 shrink-0 rounded-pill border-2 border-accent'

// Array.from keeps a full character even outside the basic alphabet
function initial(name: string) {
  return (Array.from(name.trim())[0] ?? '').toUpperCase()
}

// Round couple photo, or their initials when there is no photo or it fails to load
export default function CouplePhoto({ brideName, groomName, imageUrl }: CouplePhotoProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)

  if (imageUrl && imageUrl !== failedUrl) {
    return (
      <img
        src={imageUrl}
        alt={`Photo of ${brideName} and ${groomName}`}
        onError={() => setFailedUrl(imageUrl)}
        className={`${circleClasses} object-cover`}
      />
    )
  }

  // Hidden from screen readers: the names are already in the h1
  return (
    <div
      aria-hidden="true"
      className={`${circleClasses} flex items-center justify-center bg-subtle font-script text-h1 font-normal text-fg-brand`}
    >
      {initial(brideName)} &amp; {initial(groomName)}
    </div>
  )
}
