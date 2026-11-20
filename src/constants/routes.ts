// Use ROUTES for all paths and links
export const ROUTES = {
  // Public
  HOME: '/',
  ABOUT: '/about',
  CONTACT: '/contact',
  PRIVACY: '/privacy',
  TERMS: '/terms',
  VENDORS: '/vendors',
  VENDOR_DETAIL: '/vendors/:id',
  GALLERY: '/gallery',
  GALLERY_POST: '/gallery/:postId',
  FORUM: '/forum',
  FORUM_THREAD: '/forum/:id',
  RSVP: '/rsvp/:token',

  // Auth
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  VERIFY_EMAIL: '/verify-email',

  // Protected areas
  COUPLE: '/couple',
  VENDOR: '/vendor',
  ADMIN: '/admin',

  // 404
  NOT_FOUND: '*',

  // Build URLs for param routes
  vendorDetail: (id: string | number) => `/vendors/${encodeURIComponent(id)}`,
  galleryPost: (postId: string | number) => `/gallery/${encodeURIComponent(postId)}`,
  forumThread: (id: string | number) => `/forum/${encodeURIComponent(id)}`,
  rsvp: (token: string) => `/rsvp/${encodeURIComponent(token)}`,
} as const
