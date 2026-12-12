import { AxiosError, AxiosHeaders, type AxiosResponse } from 'axios'
import type { ErrorResponse } from '../../../types/api'
import type { PageResponse } from '../../../types/page'
import type { GalleryPostDetail, GalleryPostSummary } from '../types/gallery'

// SAMPLE DATA ONLY until the real API exists: made-up couples and vendors.
// Post ids 1-10 exist, 500 gives a server error, anything else gives 404

type ListMode = 'normal' | 'empty' | 'error'

// For testing only: 'empty' or 'error' changes the list. Always commit 'normal'
const LIST_MODE = 'normal' as ListMode

const MOCK_DELAY_MS = 600
const ERROR_POST_ID = 500

// An empty URL shows the placeholder block
const NO_PHOTO = ''
// Fails to load on purpose, to check the fallback
const BROKEN_PHOTO = '/sample/broken-photo.jpg'

const samplePosts: GalleryPostDetail[] = [
  {
    id: 1,
    brideName: 'Nethmi',
    groomName: 'Ravindu',
    weddingDate: '2026-01-30',
    district: 'KANDY',
    style: 'PORUWA',
    story:
      'We had our poruwa ceremony in the morning, with both families around us and the Kandyan drummers leading the way.\n\nAfter lunch we slipped out to the garden for photos, and the rain waited until the very last one. Dinner was simple, the dancing was not, and nobody wanted to go home.',
    photoUrls: [NO_PHOTO, NO_PHOTO, BROKEN_PHOTO, NO_PHOTO, NO_PHOTO, NO_PHOTO],
    vendors: [
      { id: 1, businessName: 'Lagoon View Ballroom', categoryName: 'Reception hall' },
      { id: 2, businessName: 'Kasun Photography', categoryName: 'Photography' },
      { id: 3, businessName: 'Spice Route Caterers', categoryName: 'Catering' },
    ],
  },
  {
    id: 2,
    brideName: 'Dilini',
    groomName: 'Chamara',
    weddingDate: '2026-03-14',
    district: 'COLOMBO',
    style: 'BALLROOM',
    story:
      'A big evening reception by the sea, with every cousin, colleague and school friend we could fit in one room.',
    photoUrls: [NO_PHOTO, NO_PHOTO, NO_PHOTO],
    vendors: [
      { id: 1, businessName: 'Lagoon View Ballroom', categoryName: 'Reception hall' },
      { id: 4, businessName: 'White Orchid Florists', categoryName: 'Flowers and decorations' },
    ],
  },
  {
    id: 3,
    brideName: 'Amali',
    groomName: 'Tharindu',
    weddingDate: '2026-04-04',
    district: 'GAMPAHA',
    style: 'BEACH',
    story: 'We got married barefoot at sunset, with sixty guests and a very windy veil.',
    photoUrls: [NO_PHOTO],
    vendors: [{ id: 2, businessName: 'Kasun Photography', categoryName: 'Photography' }],
  },
  {
    id: 4,
    brideName: 'Hiruni',
    groomName: 'Lahiru',
    weddingDate: '2026-05-16',
    district: 'BADULLA',
    style: 'DESTINATION',
    story:
      'Everyone took the train up to the hills with us. We spent the whole weekend together, not just one day.',
    photoUrls: [NO_PHOTO],
    // No vendors tagged
    vendors: [],
  },
  {
    id: 5,
    brideName: 'Ishara',
    groomName: 'Malith',
    weddingDate: '2026-07-11',
    district: 'GALLE',
    style: 'GARDEN',
    story: 'An afternoon garden party with long tables, paper lanterns and far too much cake.',
    photoUrls: [NO_PHOTO],
    vendors: [{ id: 3, businessName: 'Spice Route Caterers', categoryName: 'Catering' }],
  },
  {
    id: 6,
    brideName: 'Tharushi',
    groomName: 'Janith',
    weddingDate: '2026-08-01',
    district: 'NUWARA_ELIYA',
    style: 'GARDEN',
    story: 'Cold air, hot tea and a garden full of roses. Our grandparents danced first.',
    photoUrls: [NO_PHOTO],
    vendors: [
      { id: 4, businessName: 'White Orchid Florists', categoryName: 'Flowers and decorations' },
    ],
  },
  {
    id: 7,
    brideName: 'Sachini',
    groomName: 'Dinesh',
    weddingDate: '2026-02-21',
    district: 'GALLE',
    style: 'BEACH',
    story: 'We kept it small: our closest people, the beach, and a seafood dinner under the stars.',
    photoUrls: [NO_PHOTO],
    vendors: [{ id: 2, businessName: 'Kasun Photography', categoryName: 'Photography' }],
  },
  {
    id: 8,
    brideName: 'Kavya',
    groomName: 'Shehan',
    weddingDate: '2026-06-06',
    district: 'COLOMBO',
    style: 'BALLROOM',
    story: 'A city wedding with a live band. The first song was meant to be slow, but it did not last.',
    photoUrls: [NO_PHOTO],
    vendors: [{ id: 1, businessName: 'Lagoon View Ballroom', categoryName: 'Reception hall' }],
  },
  {
    id: 9,
    brideName: 'Piumi',
    groomName: 'Sandun',
    weddingDate: '2026-09-12',
    district: 'JAFFNA',
    style: 'DESTINATION',
    story: 'Half of our families had never been to the north before. Now they want to go every year.',
    photoUrls: [NO_PHOTO],
    vendors: [{ id: 3, businessName: 'Spice Route Caterers', categoryName: 'Catering' }],
  },
  {
    id: 10,
    brideName: 'Sanduni',
    groomName: 'Nuwan',
    weddingDate: '2026-10-24',
    district: 'MATARA',
    style: 'PORUWA',
    story: 'A traditional morning ceremony at home, with the poruwa built by our uncles the night before.',
    photoUrls: [NO_PHOTO],
    vendors: [
      { id: 4, businessName: 'White Orchid Florists', categoryName: 'Flowers and decorations' },
    ],
  },
]

function wait(signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const cancel = () => reject(new AxiosError('canceled', AxiosError.ERR_CANCELED))
    if (signal?.aborted) return cancel()
    const timer = setTimeout(resolve, MOCK_DELAY_MS)
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer)
        cancel()
      },
      { once: true },
    )
  })
}

// Builds the same error shape axios gives for a real backend error
function mockError(status: number, error: string, message: string, path: string) {
  const data: ErrorResponse = {
    timestamp: new Date().toISOString(),
    status,
    error,
    message,
    path: `/api/v1${path}`,
  }
  const response: AxiosResponse<ErrorResponse> = {
    data,
    status,
    statusText: error,
    headers: {},
    config: { headers: new AxiosHeaders() },
  }
  const axiosCode = status >= 500 ? AxiosError.ERR_BAD_RESPONSE : AxiosError.ERR_BAD_REQUEST
  return new AxiosError(message, axiosCode, undefined, undefined, response)
}

function serverError(path: string) {
  return mockError(500, 'Internal Server Error', 'Something went wrong. Please try again.', path)
}

function toSummary(post: GalleryPostDetail): GalleryPostSummary {
  const { id, brideName, groomName, weddingDate, district, style, photoUrls } = post
  return {
    id,
    brideName,
    groomName,
    weddingDate,
    district,
    style,
    coverUrl: photoUrls[0] ?? NO_PHOTO,
  }
}

export async function mockGetGalleryPosts(
  page: number,
  size: number,
  signal?: AbortSignal,
): Promise<PageResponse<GalleryPostSummary>> {
  await wait(signal)
  if (LIST_MODE === 'error') throw serverError('/gallery/posts')

  const posts = LIST_MODE === 'empty' ? [] : samplePosts
  const totalPages = Math.ceil(posts.length / size)
  return {
    content: posts.slice(page * size, (page + 1) * size).map(toSummary),
    page,
    size,
    totalElements: posts.length,
    totalPages,
    last: page >= totalPages - 1,
  }
}

export async function mockGetGalleryPost(id: number, signal?: AbortSignal) {
  await wait(signal)
  const path = `/gallery/posts/${id}`
  if (id === ERROR_POST_ID) throw serverError(path)

  const post = samplePosts.find((p) => p.id === id)
  if (!post) throw mockError(404, 'Not Found', 'This gallery post was not found.', path)
  return structuredClone(post)
}
