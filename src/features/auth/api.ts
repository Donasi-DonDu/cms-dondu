import { apiPost, buildUrl } from "@/shared/lib/api-client";
import type {
  ForgotPasswordResendOtpResponse,
  ForgotPasswordResponse,
  ForgotVerifyOtpResponse,
  GoogleCompleteRegistrationData,
  GoogleCompleteRegistrationResponse,
  GoogleExchangeResponse,
  LoginData,
  LoginResponse,
  LogoutResponse,
  RegisterData,
  RegisterResendOtpResponse,
  RegisterResponse,
  RegisterSendOtpResponse,
  RegisterVerifyOtpResponse,
  ResetPasswordData,
  ResetPasswordResponse,
} from "@/features/auth/types";

/** POST /api/auth/register/send-otp: kirim kode OTP registrasi ke email */
export function sendRegisterOtp(
  email: string,
): Promise<RegisterSendOtpResponse> {
  return apiPost<RegisterSendOtpResponse>("auth/register/send-otp", { email });
}

/** POST /api/auth/register/resend-otp: kirim ulang OTP registrasi (dibatasi cooldown) */
export function resendRegisterOtp(
  email: string,
): Promise<RegisterResendOtpResponse> {
  return apiPost<RegisterResendOtpResponse>("auth/register/resend-otp", {
    email,
  });
}

/** POST /api/auth/register/verify-otp → menghasilkan registration_token */
export function verifyRegisterOtp(
  email: string,
  otp: string,
): Promise<RegisterVerifyOtpResponse> {
  return apiPost<RegisterVerifyOtpResponse>("auth/register/verify-otp", {
    email,
    otp,
  });
}

/** POST /api/auth/register: registrasi publik, role otomatis "user". */
export function register(data: RegisterData): Promise<RegisterResponse> {
  return apiPost<RegisterResponse>("auth/register", data);
}

/** POST /api/auth/login: { email, password } */
export function login(data: LoginData): Promise<LoginResponse> {
  return apiPost<LoginResponse>("auth/login", data);
}

/**
 * POST /api/auth/logout - butuh Authorization: Bearer <token>.
 * `refreshToken` dikirim pada body agar refresh token pasangan sesi ikut
 * dicabut; bersifat opsional sesuai dokumen API.
 */
export function logout(
  token: string,
  refreshToken?: string | null,
): Promise<LogoutResponse> {
  return apiPost<LogoutResponse>(
    "auth/logout",
    refreshToken ? { refresh_token: refreshToken } : {},
    { token },
  );
}

/**
 * GET /api/auth/google/redirect
 * Mengembalikan URL lengkap untuk mengarahkan pengguna ke halaman autentikasi Google.
 */
export function getGoogleRedirectUrl(): string {
  return buildUrl("auth/google/redirect");
}

/**
 * Mengarahkan window/browser secara langsung ke endpoint GET /api/auth/google/redirect.
 */
export function redirectToGoogle(): void {
  window.location.href = getGoogleRedirectUrl();
}

/**
 * POST /api/auth/google/exchange
 * Menukar kode sekali pakai dari callback Google menjadi token.
 * Kode hanya berlaku 60 detik dan sekali pakai.
 */
export function exchangeGoogleCode(code: string): Promise<GoogleExchangeResponse> {
  return apiPost<GoogleExchangeResponse>("auth/google/exchange", { code });
}

/**
 * POST /api/auth/google/complete-registration
 * Menyelesaikan pendaftaran user baru via Google OAuth setelah mengisi nama & nomor telepon.
 */
export function completeGoogleRegistration(
  data: GoogleCompleteRegistrationData,
): Promise<GoogleCompleteRegistrationResponse> {
  return apiPost<GoogleCompleteRegistrationResponse>(
    "auth/google/complete-registration",
    data,
  );
}

/** POST /api/auth/forgot-password: kirim OTP awal */
export function requestResetOtp(
  email: string,
): Promise<ForgotPasswordResponse> {
  return apiPost<ForgotPasswordResponse>("auth/forgot-password", { email });
}

/** POST /api/auth/forgot-password/resend-otp: kirim ulang OTP lupa password (dibatasi cooldown) */
export function resendResetOtp(
  email: string,
): Promise<ForgotPasswordResendOtpResponse> {
  return apiPost<ForgotPasswordResendOtpResponse>(
    "auth/forgot-password/resend-otp",
    { email },
  );
}

/** POST /api/auth/forgot-password/verify-otp → menghasilkan reset_token */
export function verifyResetOtp(
  email: string,
  otp: string,
): Promise<ForgotVerifyOtpResponse> {
  return apiPost<ForgotVerifyOtpResponse>("auth/forgot-password/verify-otp", {
    email,
    otp,
  });
}

/** POST /api/auth/reset-password: mengubah password dengan reset_token */
export function resetPassword(
  payload: ResetPasswordData,
): Promise<ResetPasswordResponse> {
  return apiPost<ResetPasswordResponse>("auth/reset-password", payload);
}
