import { createBrowserRouter, type RouteObject } from 'react-router'
import { ROUTES } from '../../constants/routes'
import ProtectedRoute from './guards/ProtectedRoute'
import DashboardNotFound from '../../components/layout/DashboardNotFound'

// Layouts
import RootLayout from '../../layouts/RootLayout'
import PublicLayout from '../../layouts/PublicLayout'
import AuthLayout from '../../layouts/AuthLayout'
import CoupleLayout from '../../layouts/CoupleLayout'
import VendorLayout from '../../layouts/VendorLayout'
import AdminLayout from '../../layouts/AdminLayout'

// Public pages
import LandingPage from '../../features/public/pages/LandingPage'
import AboutPage from '../../features/public/pages/AboutPage'
import ContactPage from '../../features/public/pages/ContactPage'
import PrivacyPolicyPage from '../../features/public/pages/PrivacyPolicyPage'
import TermsPage from '../../features/public/pages/TermsPage'
import NotFoundPage from '../../features/public/pages/NotFoundPage'
import VendorDirectoryPage from '../../features/vendors/pages/VendorDirectoryPage'
import VendorProfilePage from '../../features/vendors/pages/VendorProfilePage'
import ComparePackagesPage from '../../features/vendors/pages/ComparePackagesPage'
import GalleryPage from '../../features/gallery/pages/GalleryPage'
import GalleryPostPage from '../../features/gallery/pages/GalleryPostPage'
import GalleryReviewsPage from '../../features/gallery/pages/GalleryReviewsPage'
import GalleryReviewDetailPage from '../../features/gallery/pages/GalleryReviewDetailPage'
import ShareWeddingPage from '../../features/gallery/pages/ShareWeddingPage'
import ForumPage from '../../features/forum/pages/ForumPage'
import ForumThreadPage from '../../features/forum/pages/ForumThreadPage'
import MyForumPostsPage from '../../features/forum/pages/MyForumPostsPage'
import RsvpPage from '../../features/invitations/pages/RsvpPage'

// Auth pages
import LoginPage from '../../features/auth/pages/LoginPage'
import RegisterChooserPage from '../../features/auth/pages/RegisterChooserPage'
import RegisterPage from '../../features/auth/pages/RegisterPage'
import VendorRegisterPage from '../../features/auth/pages/VendorRegisterPage'
import ForgotPasswordPage from '../../features/auth/pages/ForgotPasswordPage'
import ResetPasswordPage from '../../features/auth/pages/ResetPasswordPage'
import VerifyEmailPage from '../../features/auth/pages/VerifyEmailPage'
import VendorApplicationPage from '../../features/auth/pages/VendorApplicationPage'
import AuthPageBackground from '../../features/auth/components/AuthPageBackground'

// Couple pages
import CoupleOverviewPage from '../../features/tasks/pages/CoupleOverviewPage'
import TasksPage from '../../features/tasks/pages/TasksPage'
import TaskDetailsPage from '../../features/tasks/pages/TaskDetailsPage'
import BudgetPage from '../../features/tasks/pages/BudgetPage'
import CouplePackagesPage from '../../features/vendors/pages/CouplePackagesPage'
import GuestManagementPage from '../../features/guests/pages/GuestManagementPage'
import InvitationsPage from '../../features/invitations/pages/InvitationsPage'
import RsvpManagementPage from '../../features/invitations/pages/RsvpManagementPage'
import PaymentsPage from '../../features/payments/pages/PaymentsPage'
import CoupleProfilePage from '../../features/auth/pages/CoupleProfilePage'

// Couple and vendor pages
import SupportPage from '../../features/support/pages/SupportPage'

// Vendor pages
import VendorOverviewPage from '../../features/vendors/pages/VendorOverviewPage'
import BusinessProfilePage from '../../features/vendors/pages/BusinessProfilePage'
import PackagesPage from '../../features/vendors/pages/PackagesPage'
import NewPackagePage from '../../features/vendors/pages/NewPackagePage'
import EditPackagePage from '../../features/vendors/pages/EditPackagePage'
import VendorBookingsPage from '../../features/bookings/pages/VendorBookingsPage'
import VendorCalendarPage from '../../features/bookings/pages/VendorCalendarPage'
import VendorMessagesPage from '../../features/messaging/pages/VendorMessagesPage'
import SubscriptionPage from '../../features/subscription/pages/SubscriptionPage'

// Admin pages
import AdminOverviewPage from '../../features/admin/pages/AdminOverviewPage'
import VendorApprovalsPage from '../../features/admin/pages/VendorApprovalsPage'
import VendorApplicationDetailPage from '../../features/admin/pages/VendorApplicationDetailPage'
import UserAccountsPage from '../../features/admin/pages/UserAccountsPage'
import PayoutsPage from '../../features/admin/pages/PayoutsPage'
import AdminForumPage from '../../features/forum/pages/AdminForumPage'
import AdminForumPostPage from '../../features/forum/pages/AdminForumPostPage'
import AdminSupportPage from '../../features/support/pages/AdminSupportPage'

// Shared file — add paths to ROUTES first
const appRoutes: RouteObject[] = [
  // Dev only, left out of production builds
  ...(import.meta.env.DEV
    ? [
        {
          path: ROUTES.DEV_COMPONENTS,
          lazy: async () => ({
            Component: (await import('../../dev/ComponentsDemoPage')).default,
          }),
        },
      ]
    : []),

  {
    element: <PublicLayout />,
    children: [
      { path: ROUTES.HOME, element: <LandingPage /> },
      { path: ROUTES.ABOUT, element: <AboutPage /> },
      { path: ROUTES.CONTACT, element: <ContactPage /> },
      { path: ROUTES.PRIVACY, element: <PrivacyPolicyPage /> },
      { path: ROUTES.TERMS, element: <TermsPage /> },
      { path: ROUTES.VENDORS, element: <VendorDirectoryPage /> },
      { path: ROUTES.VENDOR_DETAIL, element: <VendorProfilePage /> },
      { path: ROUTES.VENDORS_COMPARE, element: <ComparePackagesPage /> },
      { path: ROUTES.GALLERY, element: <GalleryPage /> },
      { path: ROUTES.GALLERY_POST, element: <GalleryPostPage /> },
      { path: ROUTES.FORUM, element: <ForumPage /> },
      { path: ROUTES.FORUM_THREAD, element: <ForumThreadPage /> },
      // Public layout, but login needed (vendors have no forum in their dashboard)
      {
        element: <ProtectedRoute allowedRoles={['COUPLE', 'VENDOR']} />,
        children: [{ path: ROUTES.FORUM_MY_POSTS, element: <MyForumPostsPage /> }],
      },
      // Sign-up flow: public layout on a white page (SMW-92/93). Each page sends
      // logged-in users to their dashboard itself
      {
        element: <AuthPageBackground />,
        children: [
          { path: ROUTES.REGISTER, element: <RegisterChooserPage /> },
          // Role comes from the route, not from the form
          { path: ROUTES.REGISTER_COUPLE, element: <RegisterPage /> },
          { path: ROUTES.REGISTER_VENDOR, element: <VendorRegisterPage /> },
          { path: ROUTES.REGISTER_VENDOR_APPLICATION, element: <VendorApplicationPage /> },
          { path: ROUTES.VERIFY_EMAIL, element: <VerifyEmailPage /> },
        ],
      },
      { path: ROUTES.LOGIN, element: <LoginPage /> },
      // Each dashboard has its own * below, so its sidebar stays
      { path: ROUTES.NOT_FOUND, element: <NotFoundPage /> },
    ],
  },

  {
    element: <AuthLayout />,
    children: [
      { path: ROUTES.FORGOT_PASSWORD, element: <ForgotPasswordPage /> },
      { path: ROUTES.RESET_PASSWORD, element: <ResetPasswordPage /> },
      // Guest RSVP (SMW-72): no redirect for logged-in users, so couples can preview it
      { path: ROUTES.RSVP, element: <RsvpPage /> },
    ],
  },

  // Protected: guard -> layout -> pages
  {
    path: ROUTES.COUPLE,
    element: <ProtectedRoute allowedRoles={['COUPLE']} />,
    children: [
      {
        element: <CoupleLayout />,
        children: [
          { index: true, element: <CoupleOverviewPage /> },
          { path: ROUTES.COUPLE_TASKS, element: <TasksPage /> },
          { path: ROUTES.COUPLE_TASK_DETAIL, element: <TaskDetailsPage /> },
          { path: ROUTES.COUPLE_BUDGET, element: <BudgetPage /> },
          { path: ROUTES.COUPLE_VENDORS, element: <VendorDirectoryPage /> },
          { path: ROUTES.COUPLE_VENDOR_DETAIL, element: <VendorProfilePage /> },
          { path: ROUTES.COUPLE_PACKAGES, element: <CouplePackagesPage /> },
          { path: ROUTES.COUPLE_GUESTS, element: <GuestManagementPage /> },
          { path: ROUTES.COUPLE_INVITATIONS, element: <InvitationsPage /> },
          { path: ROUTES.COUPLE_RSVP, element: <RsvpManagementPage /> },
          { path: ROUTES.COUPLE_PAYMENTS, element: <PaymentsPage /> },
          { path: ROUTES.COUPLE_FORUM, element: <ForumPage /> },
          { path: ROUTES.COUPLE_FORUM_THREAD, element: <ForumThreadPage /> },
          { path: ROUTES.COUPLE_FORUM_MY_POSTS, element: <MyForumPostsPage /> },
          { path: ROUTES.COUPLE_GALLERY, element: <GalleryPage /> },
          { path: ROUTES.COUPLE_GALLERY_SHARE, element: <ShareWeddingPage /> },
          { path: ROUTES.COUPLE_GALLERY_POST, element: <GalleryPostPage /> },
          { path: ROUTES.COUPLE_PROFILE, element: <CoupleProfilePage /> },
          { path: ROUTES.COUPLE_SUPPORT, element: <SupportPage /> },
          { path: ROUTES.COUPLE_SUPPORT_TICKET, element: <SupportPage /> },
          {
            path: ROUTES.NOT_FOUND,
            element: <DashboardNotFound to={ROUTES.COUPLE_TASKS} linkLabel="Go to your tasks" />,
          },
        ],
      },
    ],
  },
  {
    path: ROUTES.VENDOR,
    element: <ProtectedRoute allowedRoles={['VENDOR']} />,
    children: [
      {
        element: <VendorLayout />,
        children: [
          { index: true, element: <VendorOverviewPage /> },
          { path: ROUTES.VENDOR_BUSINESS_PROFILE, element: <BusinessProfilePage /> },
          { path: ROUTES.VENDOR_PACKAGES, element: <PackagesPage /> },
          { path: ROUTES.VENDOR_PACKAGES_NEW, element: <NewPackagePage /> },
          { path: ROUTES.VENDOR_PACKAGE_EDIT, element: <EditPackagePage /> },
          { path: ROUTES.VENDOR_BOOKINGS, element: <VendorBookingsPage /> },
          { path: ROUTES.VENDOR_CALENDAR, element: <VendorCalendarPage /> },
          { path: ROUTES.VENDOR_MESSAGES, element: <VendorMessagesPage /> },
          { path: ROUTES.VENDOR_SUBSCRIPTION, element: <SubscriptionPage /> },
          { path: ROUTES.VENDOR_SUPPORT, element: <SupportPage /> },
          { path: ROUTES.VENDOR_SUPPORT_TICKET, element: <SupportPage /> },
          {
            path: ROUTES.NOT_FOUND,
            element: <DashboardNotFound to={ROUTES.VENDOR_PACKAGES} linkLabel="Go to your packages" />,
          },
        ],
      },
    ],
  },
  {
    path: ROUTES.ADMIN,
    element: <ProtectedRoute allowedRoles={['ADMIN']} />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, element: <AdminOverviewPage /> },
          { path: ROUTES.ADMIN_VENDOR_APPROVALS, element: <VendorApprovalsPage /> },
          {
            path: ROUTES.ADMIN_VENDOR_APPROVAL_DETAIL,
            element: <VendorApplicationDetailPage />,
          },
          { path: ROUTES.ADMIN_GALLERY, element: <GalleryReviewsPage /> },
          { path: ROUTES.ADMIN_GALLERY_REVIEW, element: <GalleryReviewDetailPage /> },
          { path: ROUTES.ADMIN_USERS, element: <UserAccountsPage /> },
          { path: ROUTES.ADMIN_PAYOUTS, element: <PayoutsPage /> },
          { path: ROUTES.ADMIN_FORUM, element: <AdminForumPage /> },
          { path: ROUTES.ADMIN_FORUM_POST, element: <AdminForumPostPage /> },
          { path: ROUTES.ADMIN_SUPPORT, element: <AdminSupportPage /> },
          { path: ROUTES.ADMIN_SUPPORT_TICKET, element: <AdminSupportPage /> },
          {
            path: ROUTES.NOT_FOUND,
            element: <DashboardNotFound to={ROUTES.ADMIN} linkLabel="Go to overview" />,
          },
        ],
      },
    ],
  },
]

// RootLayout wraps every route (scroll restoration), no path of its own
export const router = createBrowserRouter([{ element: <RootLayout />, children: appRoutes }])
