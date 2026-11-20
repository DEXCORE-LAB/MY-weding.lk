import { createBrowserRouter } from 'react-router'
import { ROUTES } from '../../constants/routes'
import ProtectedRoute from './guards/ProtectedRoute'

// Layouts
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
import GalleryPage from '../../features/gallery/pages/GalleryPage'
import GalleryPostPage from '../../features/gallery/pages/GalleryPostPage'
import ForumPage from '../../features/forum/pages/ForumPage'
import ForumThreadPage from '../../features/forum/pages/ForumThreadPage'
import RsvpPage from '../../features/invitations/pages/RsvpPage'

// Auth pages
import LoginPage from '../../features/auth/pages/LoginPage'
import RegisterPage from '../../features/auth/pages/RegisterPage'
import ForgotPasswordPage from '../../features/auth/pages/ForgotPasswordPage'
import ResetPasswordPage from '../../features/auth/pages/ResetPasswordPage'
import VerifyEmailPage from '../../features/auth/pages/VerifyEmailPage'

// Dashboard pages
import CoupleDashboardPage from '../../features/budget/pages/CoupleDashboardPage'
import VendorDashboardPage from '../../features/vendors/pages/VendorDashboardPage'
import AdminDashboardPage from '../../features/admin/pages/AdminDashboardPage'

// Shared file — add paths to ROUTES first
export const router = createBrowserRouter([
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
      { path: ROUTES.GALLERY, element: <GalleryPage /> },
      { path: ROUTES.GALLERY_POST, element: <GalleryPostPage /> },
      { path: ROUTES.FORUM, element: <ForumPage /> },
      { path: ROUTES.FORUM_THREAD, element: <ForumThreadPage /> },
    ],
  },

  {
    element: <AuthLayout />,
    children: [
      { path: ROUTES.LOGIN, element: <LoginPage /> },
      { path: ROUTES.REGISTER, element: <RegisterPage /> },
      { path: ROUTES.FORGOT_PASSWORD, element: <ForgotPasswordPage /> },
      { path: ROUTES.RESET_PASSWORD, element: <ResetPasswordPage /> },
      { path: ROUTES.VERIFY_EMAIL, element: <VerifyEmailPage /> },
    ],
  },

  // Standalone guest page, no layout
  { path: ROUTES.RSVP, element: <RsvpPage /> },

  // Protected: guard -> layout -> index page
  {
    path: ROUTES.COUPLE,
    element: <ProtectedRoute allowedRoles={['COUPLE']} />,
    children: [
      {
        element: <CoupleLayout />,
        children: [{ index: true, element: <CoupleDashboardPage /> }],
      },
    ],
  },
  {
    path: ROUTES.VENDOR,
    element: <ProtectedRoute allowedRoles={['VENDOR']} />,
    children: [
      {
        element: <VendorLayout />,
        children: [{ index: true, element: <VendorDashboardPage /> }],
      },
    ],
  },
  {
    path: ROUTES.ADMIN,
    element: <ProtectedRoute allowedRoles={['ADMIN']} />,
    children: [
      {
        element: <AdminLayout />,
        children: [{ index: true, element: <AdminDashboardPage /> }],
      },
    ],
  },

  // 404
  { path: ROUTES.NOT_FOUND, element: <NotFoundPage /> },
])
