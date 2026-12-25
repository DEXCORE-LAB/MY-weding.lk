import { useEffect, useId, useRef, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Send } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import CharacterCount from '../../../components/form/CharacterCount'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Select from '../../../components/form/Select'
import Textarea from '../../../components/form/Textarea'
import Button from '../../../components/ui/Button'
import { districtLabel } from '../../../constants/districts'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { useMe } from '../../auth/hooks/useMe'
import { useWeddingDetails } from '../../tasks/hooks/useWeddingDetails'
import { MAX_STORY_LENGTH } from '../constants/galleryLimits'
import { useGalleryPhotos, type PhotoItem } from '../hooks/useGalleryPhotos'
import { useSavePost } from '../hooks/useSavePost'
import {
  sharePostSchema,
  type SharePostFormInput,
  type SharePostFormValues,
} from '../schemas/sharePostSchema'
import type { CoupleGalleryPost } from '../types/coupleGallery'
import { getStoredPhotos } from '../utils/couplePost'
import { formatWeddingDate } from '../utils/formatWeddingDate'
import { weddingStyleOptions } from '../utils/weddingStyleLabels'
import PhotoPicker from './PhotoPicker'

const FIELDS = ['style', 'story'] as const

function getPhotosError(items: PhotoItem[]) {
  if (items.length === 0) return 'Add at least one photo'
  if (items.some((item) => item.status === 'failed')) {
    return "Some photos weren't uploaded. Try them again or remove them."
  }
  if (items.some((item) => item.status !== 'ready')) return 'Wait until your photos are uploaded'
  return undefined
}

// What everyone will see, before the couple submits (LP). Values come from the account
function PublicNotice() {
  const me = useMe()
  const wedding = useWeddingDetails()
  const { brideName, groomName } = me.data ?? {}
  const { weddingDate, district } = wedding.data ?? {}

  return (
    <div className="flex flex-col gap-2 rounded-card-sm border border-line-secondary bg-subtle p-4 text-body text-fg">
      <p className="font-semibold">Everyone will be able to see this, also without an account:</p>
      <ul className="list-disc pl-5 wrap-break-word">
        <li>Your names{brideName && groomName && `: ${brideName} & ${groomName}`}</li>
        <li>Your wedding date{weddingDate && `: ${formatWeddingDate(weddingDate)}`}</li>
        <li>Your district{district && `: ${districtLabel(district)}`}</li>
        <li>Your photos, wedding style and story</li>
      </ul>
      <p className="text-fg-secondary">An admin checks your post before it becomes public.</p>
    </div>
  )
}

type SharePostFormProps = {
  post: CoupleGalleryPost
  // Loads the post again; undefined when that fails
  onRefresh: () => Promise<CoupleGalleryPost | undefined>
  onSaved: () => void
  // Only when there is a post to go back to
  onCancel?: () => void
}

// Create or edit. Starts from the newest version, so render it only with a fresh post
export default function SharePostForm({ post, onRefresh, onSaved, onCancel }: SharePostFormProps) {
  const headingId = useId()
  const storyCountId = useId()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const photosRef = useRef<HTMLHeadingElement>(null)
  const [start] = useState(() => post.submission ?? post.published)
  const [formError, setFormError] = useState<string | null>(null)
  const photos = useGalleryPhotos(start?.photos ?? [])
  const savePost = useSavePost()

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, submitCount },
  } = useForm<SharePostFormInput, unknown, SharePostFormValues>({
    resolver: zodResolver(sharePostSchema),
    defaultValues: { style: start?.style ?? '', story: start?.story ?? '' },
  })
  const story = useWatch({ control, name: 'story' })
  const photosError = getPhotosError(photos.items)
  const isEdit = start !== null

  // The Edit button is gone, so bring the focus here
  useEffect(() => {
    if (isEdit) headingRef.current?.focus()
  }, [isEdit])

  const onSubmit = async (values: SharePostFormValues) => {
    setFormError(null)
    if (photosError) {
      photosRef.current?.focus()
      return
    }
    const photoIds = photos.items.flatMap((item) => (item.status === 'ready' ? item.photo.id : []))
    try {
      await savePost.mutateAsync({ ...values, photoIds })
      onSaved()
    } catch (error) {
      if (getErrorCode(error) === 'GALLERY_PHOTO_INVALID') {
        // Deleted meanwhile, e.g. in another tab: take it out, or every save would fail
        const latest = await onRefresh()
        if (latest) photos.keepOnly(getStoredPhotos(latest))
        setFormError("Nothing was saved. A photo wasn't available any more, so we removed it here.")
      } else if (!applyFieldErrors(error, setError, FIELDS)) {
        setFormError(getErrorMessage(error))
      }
    }
  }

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-card border border-line-subtle bg-surface p-4 sm:p-6"
    >
      <form
        noValidate
        // Wrapped, because onSubmit reads a ref and that isn't allowed while rendering
        onSubmit={(event) => void handleSubmit(onSubmit)(event)}
        className="flex flex-col gap-6"
      >
        <h2 id={headingId} ref={headingRef} tabIndex={-1} className="text-h3 text-fg outline-none">
          {isEdit ? 'Edit your post' : 'Your post'}
        </h2>

        {post.published && (
          <FormAlert variant="info">
            Your post is public now. The old version stays public until an admin approves the new one.
          </FormAlert>
        )}
        {post.submission?.status === 'PENDING' && (
          <FormAlert variant="info">
            When you submit, this replaces the version that is waiting for review.
          </FormAlert>
        )}

        <PhotoPicker
          headingRef={photosRef}
          post={post}
          photos={photos}
          disabled={isSubmitting}
          error={submitCount > 0 ? photosError : undefined}
        />

        <FormField label="Wedding style" error={errors.style?.message} className="sm:max-w-xs">
          <Select
            placeholder="Choose a style"
            options={weddingStyleOptions}
            {...register('style')}
          />
        </FormField>

        <div className="flex flex-col gap-1.5">
          <FormField
            label="Your story"
            hint="Please don't write phone numbers, emails or home addresses here."
            error={errors.story?.message}
          >
            <Textarea
              rows={8}
              placeholder="Tell other couples about your day"
              aria-describedby={storyCountId}
              readOnly={isSubmitting}
              {...register('story')}
            />
          </FormField>
          <CharacterCount
            id={storyCountId}
            count={story.trim().length}
            max={MAX_STORY_LENGTH}
            subject="Your story"
          />
        </div>

        <PublicNotice />

        {formError && <FormAlert>{formError}</FormAlert>}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" isLoading={isSubmitting} leftIcon={<Send aria-hidden="true" />}>
            Submit for review
          </Button>
          {onCancel && (
            <Button variant="outline" disabled={isSubmitting} onClick={onCancel}>
              Cancel
            </Button>
          )}
        </div>
      </form>
    </section>
  )
}
