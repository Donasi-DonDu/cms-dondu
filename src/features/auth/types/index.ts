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

export interface AuthUser {
  id: number;
  username?: string | null;
  name: string;
  email: string;
  avatar?: string | null;
  role: string;
  is_fundraiser: boolean;
}

export interface RegisteredUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
}

export interface AuthTokenMeta {
  expires_at: string;
  refresh_token: string;
  refresh_expires_at: string;
}

export interface TokenPair {
  token: string;
  expires_at?: string;
  refresh_token?: string;
  refresh_expires_at?: string;
}

// ---- Bentuk respons tiap endpoint (dokumentasi AUTH API DonDu) ----

export type LoginResponse = ApiResponse<AuthUser & TokenPair>;

export type GoogleExchangeAuthenticatedData = AuthUser &
  TokenPair & {
    fundraiser_status?: string;
    token_type?: string;
    requires_registration?: false;
  };

export interface GoogleExchangeRegistrationData {
  requires_registration: true;
  registration_token: string;
  email: string;
  name: string;
  avatar?: string | null;
}

export type GoogleExchangeData =
  | GoogleExchangeAuthenticatedData
  | GoogleExchangeRegistrationData;

export type GoogleExchangeResponse = ApiResponse<GoogleExchangeData>;

export interface GoogleCompleteRegistrationData {
  registration_token: string;
  name: string;
  phone: string;
}

export type GoogleCompleteRegistrationResponse =
  ApiResponse<GoogleExchangeAuthenticatedData>;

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
