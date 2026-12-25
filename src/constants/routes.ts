import type { Role } from '../types/role'

const DASHBOARDS: Record<Role, string> = {
  COUPLE: '/couple',
  VENDOR: '/vendor',
  ADMIN: '/admin',
}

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
  // One route for everyone; ranks above /vendors/:id
  VENDORS_COMPARE: '/vendors/compare',
  GALLERY: '/gallery',
  GALLERY_POST: '/gallery/:postId',
  FORUM: '/forum',
  FORUM_THREAD: '/forum/:id',
  // Login needed; ranks above /forum/:id
  FORUM_MY_POSTS: '/forum/my-posts',
  RSVP: '/rsvp/:token',

  // Auth
  LOGIN: '/login',
  REGISTER: '/register',
  REGISTER_COUPLE: '/register/couple',
  REGISTER_VENDOR: '/register/vendor',
  // Vendor sign-up step 2, after the email code (SMW-97)
  REGISTER_VENDOR_APPLICATION: '/register/vendor/application',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  VERIFY_EMAIL: '/verify-email',

  // Couple
  COUPLE: '/couple',
  COUPLE_TASKS: '/couple/tasks',
  COUPLE_TASK_DETAIL: '/couple/tasks/:taskId',
  COUPLE_BUDGET: '/couple/budget',
  COUPLE_VENDORS: '/couple/vendors',
  COUPLE_VENDOR_DETAIL: '/couple/vendors/:id',
  COUPLE_PACKAGES: '/couple/packages',
  COUPLE_GUESTS: '/couple/guests',
  COUPLE_INVITATIONS: '/couple/invitations',
  COUPLE_RSVP: '/couple/rsvp',
  COUPLE_PAYMENTS: '/couple/payments',
  COUPLE_FORUM: '/couple/forum',
  COUPLE_FORUM_THREAD: '/couple/forum/:id',
  COUPLE_FORUM_MY_POSTS: '/couple/forum/my-posts',
  COUPLE_GALLERY: '/couple/gallery',
  // Ranks above /couple/gallery/:postId
  COUPLE_GALLERY_SHARE: '/couple/gallery/share',
  COUPLE_GALLERY_POST: '/couple/gallery/:postId',
  COUPLE_PROFILE: '/couple/profile',
  COUPLE_SUPPORT: '/couple/support',
  COUPLE_SUPPORT_TICKET: '/couple/support/:ticketId',

  // Vendor
  VENDOR: '/vendor',
  VENDOR_BUSINESS_PROFILE: '/vendor/profile',
  VENDOR_PACKAGES: '/vendor/packages',
  VENDOR_PACKAGES_NEW: '/vendor/packages/new',
  VENDOR_PACKAGE_EDIT: '/vendor/packages/:id/edit',
  VENDOR_BOOKINGS: '/vendor/bookings',
  VENDOR_CALENDAR: '/vendor/calendar',
  VENDOR_MESSAGES: '/vendor/messages',
  VENDOR_SUBSCRIPTION: '/vendor/subscription',
  VENDOR_SUPPORT: '/vendor/support',
  VENDOR_SUPPORT_TICKET: '/vendor/support/:ticketId',

  // Admin
  ADMIN: '/admin',
  ADMIN_VENDOR_APPROVALS: '/admin/vendor-approvals',
  ADMIN_VENDOR_APPROVAL_DETAIL: '/admin/vendor-approvals/:id',
  ADMIN_GALLERY: '/admin/gallery',
  ADMIN_GALLERY_REVIEW: '/admin/gallery/:id',
  ADMIN_USERS: '/admin/users',
  ADMIN_PAYOUTS: '/admin/payouts',
  ADMIN_FORUM: '/admin/forum',
  ADMIN_FORUM_POST: '/admin/forum/:postId',
  ADMIN_SUPPORT: '/admin/support',
  ADMIN_SUPPORT_TICKET: '/admin/support/:ticketId',

  // 404
  NOT_FOUND: '*',

  // Dev only
  DEV_COMPONENTS: '/dev/components',

  // Build URLs for param routes
  vendorDetail: (id: string | number) => `/vendors/${encodeURIComponent(id)}`,
  // Ids are numbers, so the commas can stay unencoded
  vendorsCompare: (ids: readonly number[]) =>
    ids.length > 0 ? `/vendors/compare?ids=${ids.join(',')}` : '/vendors/compare',
  galleryPost: (postId: string | number) => `/gallery/${encodeURIComponent(postId)}`,
  forumThread: (id: string | number) => `/forum/${encodeURIComponent(id)}`,
  rsvp: (token: string) => `/rsvp/${encodeURIComponent(token)}`,
  coupleTaskDetail: (taskId: string | number) => `/couple/tasks/${encodeURIComponent(taskId)}`,
  coupleVendorDetail: (id: string | number) => `/couple/vendors/${encodeURIComponent(id)}`,
  coupleForumThread: (id: string | number) => `/couple/forum/${encodeURIComponent(id)}`,
  coupleGalleryPost: (postId: string | number) =>
    `/couple/gallery/${encodeURIComponent(postId)}`,
  vendorPackageEdit: (id: string | number) =>
    `/vendor/packages/${encodeURIComponent(id)}/edit`,
  coupleSupportTicket: (id: string | number) => `/couple/support/${encodeURIComponent(id)}`,
  vendorSupportTicket: (id: string | number) => `/vendor/support/${encodeURIComponent(id)}`,
  adminVendorApproval: (id: string | number) =>
    `/admin/vendor-approvals/${encodeURIComponent(id)}`,
  adminGalleryReview: (id: string | number) => `/admin/gallery/${encodeURIComponent(id)}`,
  adminForumPost: (postId: string) => `/admin/forum/${encodeURIComponent(postId)}`,
  adminSupportTicket: (id: string | number) => `/admin/support/${encodeURIComponent(id)}`,

  // Login that comes back to `redirect` (a path like /couple/tasks) afterwards
  loginWithRedirect: (redirect: string) => `/login?${new URLSearchParams({ redirect })}`,
  // Each role's own dashboard home
  dashboardFor: (role: Role) => DASHBOARDS[role],
} as const
