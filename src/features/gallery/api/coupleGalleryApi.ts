import { api } from '../../../lib/axios'
import type { CoupleGalleryPost, GalleryPhoto, SharePostRequest } from '../types/coupleGallery'

// The couple's own post (SMW-137). Always 200; without a post both versions are null
export async function getCouplePost(signal?: AbortSignal) {
  const { data } = await api.get<CoupleGalleryPost>('/couple/gallery/post', { signal })
  return data
}

// Create or edit; the new version always waits for an admin.
// 400 fieldErrors or GALLERY_PHOTO_INVALID, 409 with one of the blocked codes
export async function saveCouplePost(body: SharePostRequest) {
  const { data } = await api.put<CoupleGalleryPost>('/couple/gallery/post', body)
  return data
}

// At once, without a review. 404 when there is no post
export async function deleteCouplePost() {
  await api.delete('/couple/gallery/post')
}

// One photo per request. 400 (wrong type, over 5 MB), 409 GALLERY_PHOTO_LIMIT, 413.
// onProgress gets 0 to 1
export async function uploadGalleryPhoto(
  photo: Blob,
  onProgress: (progress: number) => void,
  signal?: AbortSignal,
) {
  const form = new FormData()
  // Not the phone's own file name, it can say too much
  form.append('file', photo, 'photo.jpg')

  const { data } = await api.post<GalleryPhoto>('/couple/gallery/photos', form, {
    // Our instance defaults to JSON (see submitVendorApplication in authApi)
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: ({ progress }) => onProgress(progress ?? 0),
    signal,
  })
  return data
}

// 409 GALLERY_PHOTO_IN_USE when a version uses it
export async function deleteGalleryPhoto(id: number) {
  await api.delete(`/couple/gallery/photos/${id}`)
}
