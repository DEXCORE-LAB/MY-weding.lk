import { useId, useRef, useState, type RefObject } from 'react'
import { ArrowLeft, ArrowRight, Image, ImagePlus, Plus, RotateCcw, Star, Trash, X } from 'lucide-react'
import FormAlert from '../../../components/form/FormAlert'
import FormError from '../../../components/form/FormError'
import Button from '../../../components/ui/Button'
import { buttonClasses } from '../../../components/ui/buttonStyles'
import { cn } from '../../../utils/cn'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { MAX_POST_PHOTOS, MAX_STORED_PHOTOS } from '../constants/galleryLimits'
import type { GalleryPhotos, PhotoItem } from '../hooks/useGalleryPhotos'
import type { CoupleGalleryPost } from '../types/coupleGallery'
import { getStoredPhotos } from '../utils/couplePost'
import GalleryImage from './GalleryImage'

type PhotoPickerProps = {
  // The form focuses it when the photos stop a submit
  headingRef: RefObject<HTMLHeadingElement | null>
  post: CoupleGalleryPost
  photos: GalleryPhotos
  disabled: boolean
  error?: string
}

function PhotoTile({ item, label }: { item: PhotoItem; label: string }) {
  if (item.status === 'ready') {
    return (
      <GalleryImage
        src={item.photo.url}
        alt={label}
        labelPlaceholder
        className="aspect-square w-full rounded-card-sm"
      />
    )
  }

  const percent = item.status === 'uploading' ? Math.round(item.progress * 100) : 0
  return (
    <div className="flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-card-sm bg-subtle p-3 text-center text-small text-fg-secondary">
      <Image className="size-6 shrink-0" aria-hidden="true" />
      <span className="w-full truncate">{item.name}</span>
      {item.status === 'waiting' && <span>Waiting…</span>}
      {item.status === 'uploading' && (
        <>
          <progress
            value={percent}
            max={100}
            aria-label={`Uploading ${item.name}`}
            className="h-1.5 w-full accent-secondary"
          />
          <span aria-hidden="true">{percent === 0 ? 'Preparing…' : `${percent}%`}</span>
        </>
      )}
      {item.status === 'failed' && <span className="font-semibold text-error">Not uploaded</span>}
    </div>
  )
}

// Choose, upload, order and remove the post's photos
export default function PhotoPicker({
  headingRef,
  post,
  photos,
  disabled,
  error,
}: PhotoPickerProps) {
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const { items, deleteStored } = photos

  const storedPhotos = getStoredPhotos(post)
  const chosenIds = new Set(items.flatMap((item) => (item.status === 'ready' ? item.photo.id : [])))
  const publicIds = new Set(post.published?.photos.map((photo) => photo.id))
  const unusedIds = new Set(post.unusedPhotos.map((photo) => photo.id))
  const otherPhotos = storedPhotos.filter((photo) => !chosenIds.has(photo.id))

  // Photos on their way will need a place too
  const notUploaded = items.filter((item) => item.status !== 'ready').length
  const uploadsLeft = items.filter(
    (item) => item.status === 'waiting' || item.status === 'uploading',
  ).length
  const freeInPost = MAX_POST_PHOTOS - items.length
  const freeInStorage = MAX_STORED_PHOTOS - storedPhotos.length - notUploaded
  const isStorageFull = storedPhotos.length >= MAX_STORED_PHOTOS
  const canAdd = !disabled && freeInPost > 0 && freeInStorage > 0

  const getStorageAdvice = () => {
    if (otherPhotos.some((photo) => unusedIds.has(photo.id))) {
      return "Delete photos you don't need below, then add new ones."
    }
    return post.submission?.status === 'PENDING'
      ? 'Remove photos from your waiting edit and submit it, or wait for the review.'
      : 'Remove photos from this version and submit it, then you can add new ones.'
  }

  const focusAdd = () => {
    // Off when it's full; then the list is the closest place
    if (canAdd) inputRef.current?.focus()
    else headingRef.current?.focus()
  }

  const handleFiles = (files: File[]) => {
    const free = Math.min(freeInPost, freeInStorage)
    const added = files.slice(0, free)
    setNotice(
      added.length < files.length
        ? `Only ${added.length} of your ${files.length} photos were added, because there was no room for more.`
        : null,
    )
    if (added.length > 0) photos.addFiles(added)
  }

  const handleMove = (key: string, to: number) => {
    photos.move(key, to)
    setAnnouncement(to === 0 ? 'Photo is now the cover.' : `Photo moved to place ${to + 1}.`)
    // The moved button loses the focus, so put it on the photo in its new place
    requestAnimationFrame(() => document.getElementById(`${id}-${key}`)?.focus())
  }

  const handleRemove = (key: string) => {
    photos.remove(key)
    setNotice(null)
    setAnnouncement('Photo removed from this post.')
    focusAdd()
  }

  return (
    <section aria-labelledby={`${id}-heading`} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h3
          ref={headingRef}
          id={`${id}-heading`}
          tabIndex={-1}
          className="text-body font-semibold text-fg outline-none"
        >
          Photos ({items.length} of {MAX_POST_PHOTOS})
        </h3>
        <p id={`${id}-hint`} className="text-small text-fg-secondary">
          Add 1 to {MAX_POST_PHOTOS} photos (JPG, PNG or WebP). The first one is the cover. We remove
          the location your phone saved in them before they are uploaded.
        </p>
      </div>

      {items.length > 0 && (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item, i) => {
            const label = i === 0 ? 'Cover photo' : `Photo ${i + 1}`
            return (
              <li
                key={item.key}
                id={`${id}-${item.key}`}
                tabIndex={-1}
                aria-label={label}
                className="flex min-w-0 flex-col gap-2 rounded-card-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-line-secondary"
              >
                <PhotoTile item={item} label={label} />
                <p className="text-small font-semibold text-fg">{label}</p>
                {item.status === 'failed' && (
                  <>
                    <p role="alert" className="text-small text-error">
                      {item.error}
                    </p>
                    <Button
                      variant="outline"
                      leftIcon={<RotateCcw aria-hidden="true" />}
                      disabled={disabled}
                      aria-label={`Try again: ${item.name}`}
                      onClick={() => photos.retry(item.key)}
                    >
                      Try again
                    </Button>
                  </>
                )}
                <div className="flex flex-wrap gap-1.5">
                  {i > 0 && (
                    <>
                      <Button
                        variant="secondary"
                        iconOnly
                        aria-label={`Make photo ${i + 1} the cover`}
                        title="Make cover"
                        disabled={disabled}
                        onClick={() => handleMove(item.key, 0)}
                      >
                        <Star aria-hidden="true" />
                      </Button>
                      <Button
                        variant="secondary"
                        iconOnly
                        aria-label={`Move photo ${i + 1} earlier`}
                        title="Move earlier"
                        disabled={disabled}
                        onClick={() => handleMove(item.key, i - 1)}
                      >
                        <ArrowLeft aria-hidden="true" />
                      </Button>
                    </>
                  )}
                  {i < items.length - 1 && (
                    <Button
                      variant="secondary"
                      iconOnly
                      aria-label={`Move photo ${i + 1} later`}
                      title="Move later"
                      disabled={disabled}
                      onClick={() => handleMove(item.key, i + 1)}
                    >
                      <ArrowRight aria-hidden="true" />
                    </Button>
                  )}
                  {item.status !== 'uploading' && (
                    <Button
                      variant="secondary"
                      iconOnly
                      aria-label={`Remove photo ${i + 1}`}
                      title="Remove"
                      disabled={disabled}
                      onClick={() => handleRemove(item.key)}
                    >
                      <X aria-hidden="true" />
                    </Button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <div>
        {/* sr-only, not hidden: it stays in the tab order (same as FileInput, which takes one file) */}
        <input
          ref={inputRef}
          id={`${id}-input`}
          type="file"
          multiple
          // iPhones turn HEIC photos into JPG for this list
          accept="image/jpeg,image/png,image/webp"
          disabled={!canAdd}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-hint ${id}-error` : `${id}-hint`}
          className="peer sr-only"
          onChange={(event) => {
            const files = [...(event.target.files ?? [])]
            // Lets the same file be picked again
            event.target.value = ''
            if (files.length > 0) handleFiles(files)
          }}
        />
        <label
          htmlFor={`${id}-input`}
          className={cn(
            buttonClasses({ variant: 'secondary' }),
            'cursor-pointer',
            'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-line-secondary',
            'peer-aria-invalid:border-error peer-aria-invalid:peer-focus-visible:outline-error',
            !canAdd && 'pointer-events-none opacity-50',
          )}
        >
          <ImagePlus aria-hidden="true" />
          Add photos
        </label>
      </div>
      <FormError id={`${id}-error`}>{error}</FormError>

      {notice && <FormAlert variant="info">{notice}</FormAlert>}
      {isStorageFull && freeInPost > 0 && (
        <FormAlert variant="info">
          {`You have ${MAX_STORED_PHOTOS} stored photos, which is the most we can keep. `}
          {getStorageAdvice()}
        </FormAlert>
      )}

      {otherPhotos.length > 0 && (
        <div className="flex flex-col gap-3 rounded-card-sm bg-subtle p-4">
          <div className="flex flex-col gap-1">
            <h4 className="text-body font-semibold text-fg">Not in this post</h4>
            <p className="text-small text-fg-secondary">
              Photos you uploaded before. When you submit, the ones you didn't add are deleted, except
              those in your public post.
            </p>
          </div>
          {deleteStored.isError && <FormAlert>{getErrorMessage(deleteStored.error)}</FormAlert>}
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {otherPhotos.map((photo, i) => (
              <li key={photo.id} className="flex min-w-0 flex-col gap-2">
                <GalleryImage
                  src={photo.url}
                  alt={`Stored photo ${i + 1}`}
                  labelPlaceholder
                  className="aspect-square w-full rounded-card-sm"
                />
                {publicIds.has(photo.id) && (
                  <p className="text-small text-fg-secondary">In your public post</p>
                )}
                <div className="flex flex-wrap gap-1.5">
                  <Button
                    variant="secondary"
                    iconOnly
                    aria-label={`Add stored photo ${i + 1} to this post`}
                    title="Add"
                    disabled={disabled || freeInPost <= 0 || deleteStored.isPending}
                    onClick={() => {
                      photos.addStored(photo)
                      setAnnouncement('Photo added to this post.')
                      focusAdd()
                    }}
                  >
                    <Plus aria-hidden="true" />
                  </Button>
                  {unusedIds.has(photo.id) && (
                    <Button
                      variant="secondary"
                      iconOnly
                      aria-label={`Delete stored photo ${i + 1}`}
                      title="Delete"
                      disabled={disabled || deleteStored.isPending}
                      isLoading={deleteStored.isPending && deleteStored.variables === photo.id}
                      onClick={() =>
                        deleteStored.mutate(photo.id, {
                          onSuccess: () => {
                            setAnnouncement('Photo deleted.')
                            headingRef.current?.focus()
                          },
                        })
                      }
                    >
                      <Trash aria-hidden="true" />
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p role="status" className={uploadsLeft > 0 ? 'text-small text-fg-secondary' : 'sr-only'}>
        {uploadsLeft > 0
          ? `Uploading your photos one at a time: ${uploadsLeft} left. Please stay on this page.`
          : announcement}
      </p>
    </section>
  )
}
