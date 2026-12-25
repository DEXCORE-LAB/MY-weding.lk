import { useEffect, useRef, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { deleteGalleryPhoto, uploadGalleryPhoto } from '../api/coupleGalleryApi'
import type { CoupleGalleryPost, GalleryPhoto } from '../types/coupleGallery'
import { PhotoPrepareError, preparePhoto } from '../utils/preparePhoto'
import { galleryKeys } from './galleryKeys'

// One place in the post. The key stays the same when the upload finishes
export type PhotoItem = { key: string; name: string } & (
  | { status: 'ready'; photo: GalleryPhoto }
  | { status: 'waiting'; file: File }
  | { status: 'uploading'; file: File; progress: number }
  | { status: 'failed'; file: File; error: string }
)

let uploadCount = 0

const toReadyItem = (photo: GalleryPhoto): PhotoItem => ({
  key: `photo-${photo.id}`,
  name: 'Photo',
  status: 'ready',
  photo,
})

// The photos chosen for the post, in order, and the uploads. One upload at a time: a failed one
// stays in the list with its error, and the others go on
export function useGalleryPhotos(initialPhotos: GalleryPhoto[]) {
  const queryClient = useQueryClient()
  const [items, setItems] = useState(() => initialPhotos.map(toReadyItem))
  const queue = useRef<{ key: string; file: File }[]>([])
  const isRunning = useRef(false)
  const abort = useRef<AbortController | null>(null)

  // Leaving the page stops the uploads
  useEffect(
    () => () => {
      queue.current = []
      abort.current?.abort()
    },
    [],
  )

  const updatePost = (update: (post: CoupleGalleryPost) => CoupleGalleryPost) =>
    queryClient.setQueryData<CoupleGalleryPost>(
      galleryKeys.couplePost(),
      (post) => post && update(post),
    )

  const replaceItem = (item: PhotoItem) =>
    setItems((prev) => prev.map((old) => (old.key === item.key ? item : old)))

  const uploadOne = async (key: string, file: File) => {
    const controller = new AbortController()
    abort.current = controller
    const base = { key, name: file.name }
    replaceItem({ ...base, status: 'uploading', file, progress: 0 })
    try {
      const prepared = await preparePhoto(file)
      const photo = await uploadGalleryPhoto(
        prepared,
        (progress) => replaceItem({ ...base, status: 'uploading', file, progress }),
        controller.signal,
      )
      // A load still on its way wouldn't have this photo yet
      await queryClient.cancelQueries({ queryKey: galleryKeys.couplePost() })
      updatePost((post) => ({ ...post, unusedPhotos: [...post.unusedPhotos, photo] }))
      replaceItem({ ...base, status: 'ready', photo })
    } catch (error) {
      // Never falls back to the original file: it can have the location in it
      const message =
        error instanceof PhotoPrepareError
          ? error.message
          : getErrorMessage(error, "This photo couldn't be uploaded. Please try again.")
      replaceItem({ ...base, status: 'failed', file, error: message })
    }
  }

  const runQueue = async () => {
    if (isRunning.current) return
    isRunning.current = true
    let next = queue.current.shift()
    while (next) {
      await uploadOne(next.key, next.file)
      next = queue.current.shift()
    }
    isRunning.current = false
  }

  const addFiles = (files: File[]) => {
    const added = files.map((file) => ({ key: `upload-${++uploadCount}`, file }))
    setItems((prev) => [
      ...prev,
      ...added.map(({ key, file }): PhotoItem => ({ key, name: file.name, status: 'waiting', file })),
    ])
    queue.current.push(...added)
    void runQueue()
  }

  const retry = (key: string) => {
    const item = items.find((found) => found.key === key)
    if (item?.status !== 'failed') return
    replaceItem({ key, name: item.name, status: 'waiting', file: item.file })
    queue.current.push({ key, file: item.file })
    void runQueue()
  }

  // Only out of this post; an uploaded photo stays stored until the save or deleteStored
  const remove = (key: string) => {
    queue.current = queue.current.filter((queued) => queued.key !== key)
    setItems((prev) => prev.filter((item) => item.key !== key))
  }

  const move = (key: string, to: number) =>
    setItems((prev) => {
      const item = prev.find((found) => found.key === key)
      if (!item) return prev
      return prev.filter((other) => other.key !== key).toSpliced(to, 0, item)
    })

  const addStored = (photo: GalleryPhoto) =>
    setItems((prev) =>
      prev.some((item) => item.status === 'ready' && item.photo.id === photo.id)
        ? prev
        : [...prev, toReadyItem(photo)],
    )

  // After a save said that a photo is gone
  const keepOnly = (photos: GalleryPhoto[]) => {
    const ids = new Set(photos.map((photo) => photo.id))
    setItems((prev) => prev.filter((item) => item.status !== 'ready' || ids.has(item.photo.id)))
  }

  // For stored photos that no version uses
  const deleteStored = useMutation({
    mutationFn: async (id: number) => {
      try {
        await deleteGalleryPhoto(id)
      } catch (error) {
        if (getErrorStatus(error) !== 404) throw error
      }
    },
    onSuccess: async (_, id) => {
      await queryClient.cancelQueries({ queryKey: galleryKeys.couplePost() })
      updatePost((post) => ({
        ...post,
        unusedPhotos: post.unusedPhotos.filter((photo) => photo.id !== id),
      }))
    },
  })

  return { items, addFiles, retry, remove, move, addStored, keepOnly, deleteStored }
}

export type GalleryPhotos = ReturnType<typeof useGalleryPhotos>
