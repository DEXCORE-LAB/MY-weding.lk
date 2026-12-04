import { api, refreshSession } from '../../../lib/axios'
import type {
  ForgotPasswordRequest,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  ResetPasswordRequest,
  UserResponse,
  VerifyEmailRequest,
} from '../types/auth'

export async function login(body: LoginRequest) {
  const { data } = await api.post<LoginResponse>('/auth/login', body)
  return data
}

export async function registerCouple(body: RegisterRequest) {
  const { data } = await api.post<UserResponse>('/auth/register/couple', body)
  return data
}

export async function registerVendor(body: RegisterRequest) {
  const { data } = await api.post<UserResponse>('/auth/register/vendor', body)
  return data
}

// Lives in lib/axios so the interceptor can use it too; returns the new access token
export function refresh() {
  return refreshSession()
}

export async function logout() {
  await api.post('/auth/logout')
}

// Always 204, even for unknown emails
export async function forgotPassword(body: ForgotPasswordRequest) {
  await api.post('/auth/forgot-password', body)
}

// 204 on success; the backend also revokes every session of that user
export async function resetPassword(body: ResetPasswordRequest) {
  await api.post('/auth/reset-password', body)
}

// 204 on success or if already verified; 400 for a bad, used or expired link
export async function verifyEmail(body: VerifyEmailRequest) {
  await api.post('/auth/verify-email', body)
}

// Needs login. Emails a new link and kills the older ones (nothing sent if verified)
export async function resendVerification() {
  await api.post('/auth/resend-verification')
}

export async function getMe() {
  const { data } = await api.get<UserResponse>('/auth/me')
  return data
}
