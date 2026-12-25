import { useEffect, useId, useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import CharacterCount from '../../../components/form/CharacterCount'
import FileInput from '../../../components/form/FileInput'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Textarea from '../../../components/form/Textarea'
import Button from '../../../components/ui/Button'
import Loader from '../../../components/ui/Loader'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorMessage } from '../../../utils/getErrorMessage'
// Dewmini's helper, imported directly with LP's approval; never change it here (Sprint 4 moves it)
import { PhotoPrepareError, preparePhoto } from '../../gallery/utils/preparePhoto'
import { PACKAGE_ERROR_CODES } from '../constants/packageErrorCodes'
import { PORTFOLIO_ERROR_CODES } from '../constants/portfolioErrorCodes'
import { PORTFOLIO_CAPTION_MAX, PORTFOLIO_MAX_BYTES } from '../constants/portfolioLimits'
import { isConnectionBreak, useUploadPortfolioPhoto } from '../hooks/useUploadPortfolioPhoto'
import {
  portfolioPhotoSchema,
  type PortfolioPhotoFormInput,
  type PortfolioPhotoFormValues,
} from '../schemas/portfolioPhotoSchema'

const resolver = zodResolver(portfolioPhotoSchema)

const CONNECTION_MESSAGE =
  "The connection broke during the upload. We reloaded your photos: if this photo is in the list now, it was saved and you don't need to add it again."

type Prepared = { blob: Blob; previewUrl: string }

// Inside PortfolioManagerCard; the card hides it at 12 photos
export default function PortfolioUploadForm({ vendorId }: { vendorId: number }) {
  const captionCountId = useId()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const upload = useUploadPortfolioPhoto(vendorId)

  const [file, setFile] = useState<File | null>(null)
  const [prepared, setPrepared] = useState<Prepared | null>(null)
  const [preparing, setPreparing] = useState(false)
  const [photoError, setPhotoError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  // Only the latest choice counts: older prepare results are ignored (LP)
  const choiceCount = useRef(0)
  // For the unmount cleanup
  const previewUrl = useRef<string | null>(null)

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PortfolioPhotoFormInput, unknown, PortfolioPhotoFormValues>({
    resolver,
    defaultValues: { caption: '' },
  })
  const captionText = useWatch({ control, name: 'caption' })

  useEffect(
    () => () => {
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current)
    },
    [],
  )

  const showPrepared = (next: Prepared | null) => {
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current)
    previewUrl.current = next?.previewUrl ?? null
    setPrepared(next)
  }

  // Prepared when chosen, so the preview shows the photo exactly as it will be saved
  const choose = async (next: File | null) => {
    const choice = ++choiceCount.current
    setFile(next)
    showPrepared(null)
    setPhotoError(null)
    setFormError(null)
    if (!next) {
      setPreparing(false)
      return
    }

    setPreparing(true)
    try {
      const blob = await preparePhoto(next)
      if (choice !== choiceCount.current) return
      if (blob.size > PORTFOLIO_MAX_BYTES) {
        setPhotoError('This photo is still over 5 MB after preparing. Choose a smaller one.')
      } else {
        showPrepared({ blob, previewUrl: URL.createObjectURL(blob) })
      }
    } catch (error) {
      if (choice !== choiceCount.current) return
      // Never falls back to the original: it can have the GPS location in it
      setPhotoError(
        error instanceof PhotoPrepareError
          ? error.message
          : "We couldn't prepare this photo. Try again, or choose another one.",
      )
    } finally {
      if (choice === choiceCount.current) setPreparing(false)
    }
  }

  const onSubmit = async ({ caption }: PortfolioPhotoFormValues) => {
    setFormError(null)
    if (!prepared) {
      if (!file) setPhotoError('Choose a photo')
      fileInputRef.current?.focus()
      return
    }
    try {
      await upload.mutateAsync({ photo: prepared.blob, caption })
      // Ready for the next photo
      ++choiceCount.current
      setFile(null)
      showPrepared(null)
      reset({ caption: '' })
      fileInputRef.current?.focus()
    } catch (error) {
      // The photo and caption stay, so the vendor can try again
      if (getErrorCode(error) === PORTFOLIO_ERROR_CODES.PORTFOLIO_LIMIT_REACHED) {
        // The hook showed a toast and reloaded; the card now hides this form
        return
      }
      if (getErrorCode(error) === PACKAGE_ERROR_CODES.VENDOR_NOT_APPROVED) {
        setFormError(
          "Your vendor account isn't approved right now, so you can't add photos. Contact us if you think this is a mistake.",
        )
      } else if (isConnectionBreak(error)) {
        setFormError(CONNECTION_MESSAGE)
      } else if (!applyFieldErrors(error, setError, ['caption'])) {
        // File errors have no code; the backend message says what is wrong
        setFormError(getErrorMessage(error, "Couldn't add this photo. Please try again."))
      }
    }
  }

  const busy = preparing || isSubmitting

  return (
    <form
      noValidate
      // Called in the handler: onSubmit uses refs, which must not be read during render
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      className="flex flex-col gap-5 border-t border-line-subtle pt-5"
    >
      <h3 className="text-h4 text-fg">Add a photo</h3>

      {formError && <FormAlert>{formError}</FormAlert>}

      <FormField
        label="Photo"
        hint="JPG or PNG. We remove the location and other details saved in the file."
        error={photoError ?? undefined}
      >
        <FileInput
          ref={fileInputRef}
          accept="image/*"
          value={file}
          onChange={(next) => void choose(next)}
          buttonLabel="Choose photo"
          changeLabel="Choose another photo"
          disabled={isSubmitting}
        />
      </FormField>

      {preparing && <Loader size="sm" label="Preparing photo…" showLabel />}
      {prepared && (
        <img
          src={prepared.previewUrl}
          alt="Preview of the photo you chose"
          className="aspect-square w-40 rounded-card-sm border border-line-subtle object-cover"
        />
      )}

      <FormField label="Caption (optional)" error={errors.caption?.message}>
        <Textarea rows={2} aria-describedby={captionCountId} {...register('caption')} />
        <CharacterCount
          id={captionCountId}
          count={captionText.length}
          max={PORTFOLIO_CAPTION_MAX}
          subject="Your caption"
        />
      </FormField>

      <Button type="submit" isLoading={isSubmitting} disabled={busy} className="self-start">
        Upload photo
      </Button>
    </form>
  )
}
