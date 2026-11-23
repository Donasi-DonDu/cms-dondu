import type { ApiResponse } from "@/lib/api-client";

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
  name: string;
  email: string;
  phone: string;
  password: string;
  password_confirmation: string;
  terms: boolean;
}

export interface CreatePasswordData {
  password: string;
  confirmPassword: string;
}

/** Data pengguna pada respons login (username bisa null). */
export interface AuthUser {
  id: number;
  username: string | null;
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

// ---- Bentuk respons tiap endpoint (dokumentasi AUTH API) ----

export type LoginResponse = ApiResponse<AuthUser & { token: string }>;
export type LogoutResponse = ApiResponse<null>;
export type RegisterResponse = ApiResponse<RegisteredUser>;
export type ForgotPasswordResponse = ApiResponse<null>;

export type ForgotVerifyOtpResponse = ApiResponse<{
  email: string;
  reset_token: string;
  expires_at: string;
}>;

export type ResetPasswordResponse = ApiResponse<null>;
