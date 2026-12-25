// Long side in pixels: sharp on a large screen, and small enough to upload
const MAX_SIDE = 2560
// The backend's limit is 5 MB; stay a little under it
const MAX_BYTES = 4_900_000
const QUALITIES = [0.9, 0.8, 0.7, 0.5]

// Its message is safe to show to the couple
export class PhotoPrepareError extends Error {}

function toJpeg(canvas: HTMLCanvasElement, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
}

// Draws the photo again as a new JPEG. Only the pixels are copied, so the GPS location and
// everything else the phone saved in the file is gone.
// Throws PhotoPrepareError; the caller must never upload the original instead
export async function preparePhoto(file: File): Promise<Blob> {
  let bitmap: ImageBitmap
  try {
    // from-image: turns the photo upright, because the phone's rotation note is removed too
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    throw new PhotoPrepareError("We can't open this photo. Save it as a JPG or PNG and try again.")
  }

  const canvas = document.createElement('canvas')
  try {
    // Never made larger, that would only blur it
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))

    const context = canvas.getContext('2d')
    if (!context) throw new Error('No canvas')
    // JPEG has no transparency; without this, see-through parts turn black
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.imageSmoothingQuality = 'high'
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)

    for (const quality of QUALITIES) {
      const photo = await toJpeg(canvas, quality)
      if (photo?.type === 'image/jpeg' && photo.size <= MAX_BYTES) return photo
    }
  } catch {
    // Same message as below
  } finally {
    bitmap.close()
    // Phones keep the memory of old canvases for a while, so give it back now
    canvas.width = 0
    canvas.height = 0
  }
  throw new PhotoPrepareError("We couldn't prepare this photo. Try again, or choose another one.")
}
