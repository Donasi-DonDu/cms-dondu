import { apiPost, buildUrl } from "@/shared/lib/api-client";
import type {
  ForgotPasswordResendOtpResponse,
  ForgotPasswordResponse,
  ForgotVerifyOtpResponse,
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

/** POST /api/register/send-otp — kirim kode OTP registrasi ke email */
export function sendRegisterOtp(
  email: string,
): Promise<RegisterSendOtpResponse> {
  return apiPost<RegisterSendOtpResponse>("register/send-otp", { email });
}

/** POST /api/register/resend-otp — kirim ulang OTP registrasi (dibatasi cooldown) */
export function resendRegisterOtp(
  email: string,
): Promise<RegisterResendOtpResponse> {
  return apiPost<RegisterResendOtpResponse>("register/resend-otp", { email });
}

/** POST /api/register/verify-otp → menghasilkan registration_token */
export function verifyRegisterOtp(
  email: string,
  otp: string,
): Promise<RegisterVerifyOtpResponse> {
  return apiPost<RegisterVerifyOtpResponse>("register/verify-otp", {
    email,
    otp,
  });
}

/** POST /api/register — registrasi publik, role otomatis "user". */
export function register(data: RegisterData): Promise<RegisterResponse> {
  return apiPost<RegisterResponse>("register", data);
}

/** POST /api/login — { email, password } */
export function login(data: LoginData): Promise<LoginResponse> {
  return apiPost<LoginResponse>("login", data);
}

/**
 * POST /api/logout — butuh Authorization: Bearer <token>.
 * `refreshToken` dikirim pada body agar refresh token pasangan sesi ikut
 * dicabut; bersifat opsional sesuai dokumen API.
 */
export function logout(
  token: string,
  refreshToken?: string | null,
): Promise<LogoutResponse> {
  return apiPost<LogoutResponse>(
    "logout",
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

/** POST /api/forgot-password — kirim OTP awal */
export function requestResetOtp(
  email: string,
): Promise<ForgotPasswordResponse> {
  return apiPost<ForgotPasswordResponse>("forgot-password", { email });
}

/** POST /api/forgot-password/resend-otp — kirim ulang OTP lupa password (dibatasi cooldown) */
export function resendResetOtp(
  email: string,
): Promise<ForgotPasswordResendOtpResponse> {
  return apiPost<ForgotPasswordResendOtpResponse>("forgot-password/resend-otp", {
    email,
  });
}

/** POST /api/forgot-password/verify-otp → menghasilkan reset_token */
export function verifyResetOtp(
  email: string,
  otp: string,
): Promise<ForgotVerifyOtpResponse> {
  return apiPost<ForgotVerifyOtpResponse>("forgot-password/verify-otp", {
    email,
    otp,
  });
}

/** POST /api/reset-password — mengubah password dengan reset_token */
export function resetPassword(
  payload: ResetPasswordData,
): Promise<ResetPasswordResponse> {
  return apiPost<ResetPasswordResponse>("reset-password", payload);
}
