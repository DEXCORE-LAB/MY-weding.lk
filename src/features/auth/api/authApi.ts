import { api, refreshSession } from '../../../lib/axios'
import type {
  CoupleRegisterRequest,
  ForgotPasswordRequest,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  ResendVerificationRequest,
  ResetPasswordRequest,
  SendPhoneCodeRequest,
  UserResponse,
  VendorApplicationRequest,
  VendorApplicationResponse,
  VerifyEmailRequest,
  VerifyEmailResponse,
  VerifyPhoneRequest,
} from '../types/auth'

export async function login(body: LoginRequest) {
  const { data } = await api.post<LoginResponse>('/auth/login', body)
  return data
}

// SMW-94: 201 UserResponse; 400 fieldErrors (a field can repeat); 409 email taken
export async function registerCouple(body: CoupleRegisterRequest) {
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

// Couples (and anyone already verified) get 204 → null; a vendor gets 200 with the
// application token. 400 with code VERIFICATION_CODE_INVALID or VERIFICATION_CODE_LOCKED
export async function verifyEmail(body: VerifyEmailRequest) {
  const response = await api.post<VerifyEmailResponse | ''>('/auth/verify-email', body)
  return response.status === 200 && response.data ? response.data : null
}

// Public. Emails a new code, older codes stop working. Always 204;
// 429 RESEND_COOLDOWN + Retry-After within 60 s of the last code;
// 429 RATE_LIMIT_EXCEEDED + Retry-After over the per-IP/per-email cap (SMW-106)
export async function resendVerification(body: ResendVerificationRequest) {
  await api.post('/auth/resend-verification', body)
}

export const SMS_NOT_AVAILABLE_MESSAGE =
  "SMS verification isn't available yet. Use the code we emailed you."

// Thrown by the SMS stubs below; no request was made
export class SmsNotAvailableError extends Error {
  constructor() {
    super(SMS_NOT_AVAILABLE_MESSAGE)
    this.name = 'SmsNotAvailableError'
  }
}

// TODO(M1): SMS codes aren't on the backend yet (later ticket), so both reject without a request.
// Proposed contract (SMW-94), same style as verify-email / resend-verification, both public:
//   POST /auth/send-phone-code { email } → 204 always (also unknown email, no phone, already
//     verified). Texts the phone stored on the account; a new code kills older ones; 10 min expiry.
//     429 SMS_RESEND_COOLDOWN + Retry-After (60 s), 429 SMS_DAILY_LIMIT + Retry-After (5 a day),
//     400 fieldErrors (email), 503 SMS_UNAVAILABLE (provider down). Retry-After exposed via CORS.
//   POST /auth/verify-phone { email, code } → 204 (couples only); 400 VERIFICATION_CODE_INVALID
//     (wrong/expired/unknown email, one code on purpose), 400 VERIFICATION_CODE_LOCKED (5 tries),
//     400 fieldErrors (email, code).
//   Open decision: does a verified phone count as verified for login (403 EMAIL_NOT_VERIFIED)?
export const sendSmsCode: (body: SendPhoneCodeRequest) => Promise<void> = async () => {
  throw new SmsNotAvailableError()
}

export const verifySmsCode: (body: VerifyPhoneRequest) => Promise<void> = async () => {
  throw new SmsNotAvailableError()
}

// Vendor sign-up step 2 (SMW-97). Public: the application token from verify-email is the proof.
// 401 APPLICATION_TOKEN_INVALID, 409 VENDOR_APPLICATION_NOT_ALLOWED, 413 FILE_TOO_LARGE
export async function submitVendorApplication(
  token: string,
  body: VendorApplicationRequest,
  proof?: File,
) {
  const form = new FormData()
  // The backend reads "data" as JSON, so it has to be a Blob with that type
  form.append('data', new Blob([JSON.stringify(body)], { type: 'application/json' }))
  // No file = no part at all
  if (proof) form.append('proof', proof)

  const { data } = await api.post<VendorApplicationResponse>('/vendor-applications', form, {
    headers: {
      'X-Vendor-Application-Token': token,
      // Our instance defaults to JSON, and axios would then turn the FormData into a JSON
      // string. With this, axios drops the header and the browser adds the boundary itself
      'Content-Type': 'multipart/form-data',
    },
  })
  return data
}

export async function getMe() {
  const { data } = await api.get<UserResponse>('/auth/me')
  return data
}
