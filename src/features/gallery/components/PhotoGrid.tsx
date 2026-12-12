import GalleryImage from './GalleryImage'

type PhotoGridProps = {
  photoUrls: string[]
  brideName: string
  groomName: string
}

// First photo large, the rest in a small grid below
export default function PhotoGrid({ photoUrls, brideName, groomName }: PhotoGridProps) {
  // No photos at all: still show one placeholder
  const urls = photoUrls.length > 0 ? photoUrls : ['']

  return (
    <ul className="grid grid-cols-3 gap-3">
      {urls.map((url, i) => (
        // The index is fine as a key: the list never changes order
        <li key={i} className={i === 0 ? 'col-span-3' : undefined}>
          <GalleryImage
            src={url}
            alt={`Photo ${i + 1} from ${brideName} and ${groomName}'s wedding`}
            labelPlaceholder
            className={i === 0 ? 'aspect-4/3 w-full rounded-card' : 'aspect-square w-full rounded-card-sm'}
          />
        </li>
      ))}
    </ul>
  )
}
