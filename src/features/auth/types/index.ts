import type { ApiResponse } from "@/shared/lib/api-client";

export type AuthModalStep =
  | "login"
  | "register"
  | "create-password"
  | "forgot-password"
  | "verify-otp"
  | "change-password";

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  registration_token: string;
  name: string;
  email?: string;
  phone: string;
  password: string;
  password_confirmation: string;
  terms?: boolean;
}

export interface ResetPasswordData {
  email: string;
  reset_token: string;
  password: string;
  password_confirmation: string;
}

export interface CreatePasswordData {
  password: string;
  confirmPassword: string;
}

/** Data pengguna pada respons login (username bisa null). */
export interface AuthUser {
  id: number;
  username?: string | null;
  name: string;
  email: string;
  role: string;
  is_fundraiser: boolean;
}

/** Data pengguna pada respons registrasi (belum ada token). */
export interface RegisteredUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
}

/**
 * Pasangan token + refresh token dan batas kedaluwarsanya (masa berlaku
 * token 60 menit, refresh token 14 hari). Disisipkan di respons
 * login, Google OAuth exchange, dan refresh.
 */
export interface AuthTokenMeta {
  expires_at: string;
  refresh_token: string;
  refresh_expires_at: string;
}

/**
 * Pasangan token yang dikembalikan `POST /login` dan Google exchange.
 * Field kedaluwarsa opsional agar pemanggil lama tetap berfungsi.
 */
export interface TokenPair {
  token: string;
  expires_at?: string;
  refresh_token?: string;
  refresh_expires_at?: string;
}

// ---- Bentuk respons tiap endpoint (dokumentasi AUTH API DonDu) ----

export type LoginResponse = ApiResponse<AuthUser & TokenPair>;

/** Respons user lama pada POST /api/auth/google/exchange atau /complete-registration. */
export type GoogleExchangeAuthenticatedData = AuthUser &
  TokenPair & {
    fundraiser_status?: string;
    token_type?: string;
    requires_registration?: false;
  };

/** Respons user baru pada POST /api/auth/google/exchange yang perlu melengkapi data diri. */
export interface GoogleExchangeRegistrationData {
  requires_registration: true;
  registration_token: string;
  email: string;
  name: string;
}

export type GoogleExchangeData =
  | GoogleExchangeAuthenticatedData
  | GoogleExchangeRegistrationData;

/** Respons POST /api/auth/google/exchange. */
export type GoogleExchangeResponse = ApiResponse<GoogleExchangeData>;

/** Payload POST /api/auth/google/complete-registration. */
export interface GoogleCompleteRegistrationData {
  registration_token: string;
  name: string;
  phone: string;
}

/** Respons POST /api/auth/google/complete-registration. */
export type GoogleCompleteRegistrationResponse =
  ApiResponse<GoogleExchangeAuthenticatedData>;

/**
 * Respons POST /api/auth/refresh — refresh token lama (sekali pakai,
 * sistem rotasi) ditukar dengan pasangan token & refresh token baru.
 */
export type RefreshResponse = ApiResponse<{ token: string } & AuthTokenMeta>;
export type LogoutResponse = ApiResponse<null>;
export type RegisterResponse = ApiResponse<RegisteredUser>;

export type RegisterSendOtpResponse = ApiResponse<{
  email: string;
  otp_expires_at: string;
}>;

export type RegisterResendOtpResponse = ApiResponse<{
  email: string;
  otp_expires_at: string;
}>;

export type RegisterVerifyOtpResponse = ApiResponse<{
  email: string;
  registration_token: string;
  expires_at: string;
}>;

export type ForgotPasswordResponse = ApiResponse<null>;
export type ForgotPasswordResendOtpResponse = ApiResponse<null>;

export type ForgotVerifyOtpResponse = ApiResponse<{
  email: string;
  reset_token: string;
  expires_at: string;
}>;

export type ResetPasswordResponse = ApiResponse<null>;
